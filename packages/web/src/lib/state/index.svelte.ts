import {
	FILTER_TYPE,
	SiziumError,
	SiziumFilter,
} from '@sizium/core'
import { SiziumLocal }    from '@sizium/core/local'
import { SiziumRegistry } from '@sizium/core/registry'
import { tick }           from 'svelte'

import type {
	LocalPackageFile,
	LocalSourceKind,
} from '#files'
import type {
	FilterType,
	SiziumResponse,
} from '@sizium/core'

import {
	decodeQueryParam,
	downloadJsonFile,
	normalizeQuery,
	parseQueryTokens,
} from '#utils'
import { browser } from '$app/env'
import { goto }    from '$app/navigation'
import { page }    from '$app/state'

export type PkgInfo = SiziumResponse['packages'][0]
export type PkgData = SiziumResponse & {
	main                        : PkgInfo
	isFiltered?                 : boolean
	filtered?                   : PkgInfo[]
	filter?                     : string
	hasLifeCycleInstallScripts? : boolean
}
export type SortType = FilterType
export type SearchSource = 'registry' | 'local' | 'local-dir' | 'url'

export type CompareResult = {
	query   : string
	label   : string
	source  : SearchSource
	loading : boolean
	data?   : SiziumResponse
	error?  : string
}

type ResolvedToken = {
	data   : SiziumResponse | undefined
	error  : string | undefined
	source : SearchSource
	label  : string
}

type LocalSource = {
	json    : string
	label   : string
	kind    : LocalSourceKind
	id      : string
	version : string
}

export type LocalConflict = {
	token         : string
	id            : string
	version       : string
	existingLabel : string
	incomingLabel : string
}

type PreparedLocalFile = {
	token  : string
	source : LocalSource
}

export const SORT_TEXT = {
	[FILTER_TYPE.ATOZ]              : 'A-Z',
	[FILTER_TYPE.ZTOA]              : 'Z-A',
	[FILTER_TYPE.SIZE]              : 'Package Size',
	[FILTER_TYPE.LEVEL]             : 'Dependency Level',
	[FILTER_TYPE.DEPENDENCES_SIZE]  : 'Dependency Size',
	[FILTER_TYPE.DEPENDENCES_COUNT] : 'Dependency Count',
} satisfies Record<SortType, string>

export const SORT_DEFAULT: SortType = FILTER_TYPE.LEVEL
export const PAGE_SIZE = 40

const CACHE_KEY              = 'sizium:cache:v2'
const CACHE_TTL              = 1000 * 60 * 60 * 3
const MAX_CACHE_ITEMS        = 18
const HIGHLIGHT_MS           = 2200
const LOCAL_TOKEN_PREFIX     = 'local:'
const LOCAL_DIR_TOKEN_PREFIX = 'local-dir:'

type CacheEntry = {
	data : SiziumResponse
	at   : number
}

const memoryCache = new Map<string, CacheEntry>()
let cacheHydrated = false

const hydrateCache = () => {

	if ( !browser || cacheHydrated ) return
	cacheHydrated = true

	try {

		const raw = sessionStorage.getItem( CACHE_KEY )
		if ( !raw ) return

		const parsed = JSON.parse( raw ) as Record<string, CacheEntry>
		const now    = Date.now()

		for ( const [ key, entry ] of Object.entries( parsed ) ) {

			if ( entry?.data && typeof entry.at === 'number' && now - entry.at < CACHE_TTL )
				memoryCache.set( key, entry )

		}

	}
	catch {

		// Storage can be unavailable or corrupted. The in-memory cache still works.
		memoryCache.clear()

	}

}

const persistCache = () => {

	if ( !browser ) return

	try {

		const entries = [ ...memoryCache.entries() ]
			.sort( ( a, b ) => b[1].at - a[1].at )
			.slice( 0, MAX_CACHE_ITEMS )

		memoryCache.clear()
		for ( const [ key, entry ] of entries ) memoryCache.set( key, entry )

		sessionStorage.setItem( CACHE_KEY, JSON.stringify( Object.fromEntries( entries ) ) )

	}
	catch {

		// Ignore quota errors so searching keeps working.
		try {

			sessionStorage.removeItem( CACHE_KEY )

		}
		catch {

			// Ignore.

		}

	}

}

const getCached = ( name: string ): SiziumResponse | undefined => {

	hydrateCache()

	const key   = name.trim().toLowerCase()
	const entry = memoryCache.get( key )
	if ( !entry ) return undefined

	if ( Date.now() - entry.at > CACHE_TTL ) {

		memoryCache.delete( key )
		return undefined

	}

	// Refresh LRU position.
	memoryCache.delete( key )
	memoryCache.set( key, entry )

	return entry.data

}

const setCached = ( name: string, data: SiziumResponse ) => {

	hydrateCache()

	const key = name.trim().toLowerCase()
	memoryCache.set( key, {
		data,
		at : Date.now(),
	} )
	persistCache()

}

const parseCache = ( value: string ) => {

	const decoded = decodeQueryParam( value ).trim()
	return decoded

}

const isSortType = ( value: string ): value is SortType => {

	return Object.values( FILTER_TYPE ).includes( value as SortType )

}

const isHttpUrl = ( value: string ) => /^https?:\/\//i.test( value )

const parseNpmPackageUrl = ( value: string ): string | undefined => {

	if ( !/^(https?:\/\/)?(?:www\.)?npmjs\.com\/package\//i.test( value ) ) return undefined

	try {

		const url      = new URL( isHttpUrl( value ) ? value : `https://${value}` )
		const segments = url.pathname.split( '/' ).filter( Boolean ).map( segment => decodeURIComponent( segment ) )
		if ( segments[0] !== 'package' || !segments[1] ) return undefined

		let name = segments[1],
			rest: string[],
			version: string | undefined

		if ( name.startsWith( '@' ) ) {

			const packageName = segments[2]
			if ( !packageName ) return undefined
			name = `${name}/${packageName}`
			rest = segments.slice( 3 )

		}
		else rest = segments.slice( 2 )

		if ( rest[0] === 'v' && rest[1] ) version = rest[1]

		return version ? `${name}@${version}` : name

	}
	catch {

		return undefined

	}

}

const formatError = ( error: unknown, packageName: string ) => {

	const message = error instanceof SiziumError
		? error.data?.msg || error.message
		: error instanceof Error
			? error.message
			: String( error )

	if ( /404|not found/i.test( message ) )
		return `Package "${packageName}" was not found. Check the name and version and try again.`

	if ( /Failed to fetch|NetworkError|fetch failed/i.test( message ) )
		return 'The npm registry could not be reached. Check your connection and try again.'

	return message

}

const sanitizeFileName = ( value: string ) => {

	const cleaned = value.replace( /[^a-z0-9._-]+/gi, '-' ).replace( /^-+|-+$/g, '' )
	return cleaned.slice( 0, 70 ) || 'search'

}

class PackageState {

	ID = {
		search      : 's',
		filter      : 'filter',
		sort        : 'sort',
		sortType    : FILTER_TYPE,
		sortText    : SORT_TEXT,
		sortDefault : SORT_DEFAULT,
	}

	/**
	 * Input value for the search form.
	 */
	query          : string = $state( '' )
	activeQuery    : string = $state( '' )
	loading        : boolean = $state( false )
	error          : string | undefined = $state( undefined )
	filter         : string = $state( '' )
	sortBy         : SortType = $state( SORT_DEFAULT )
	source         : SearchSource = $state( 'registry' )
	compareResults : CompareResult[] = $state( [] )
	highlightedId  : string | undefined = $state( undefined )
	localConflict  : { items: LocalConflict[] } | undefined = $state( undefined )

	#data              : SiziumResponse | undefined = $state( undefined )
	#lastSearch       = ''
	#requestId        = 0
	#visible          = $state( PAGE_SIZE )
	#localSources     = new Map<string, LocalSource>()
	#pendingLocalFiles : PreparedLocalFile[] = []
	#highlightTimer    : ReturnType<typeof setTimeout> | undefined

	isCompare : boolean = $derived( this.compareResults.length > 1 )

	main : PkgInfo | undefined = $derived.by( () => {

		if ( !this.#data ) return undefined
		const main = this.#data.packages.find( pkg => pkg.name === this.#data?.id && pkg.level === 0 )
		return main || this.#data.packages.find( pkg => pkg.name === this.#data?.id )

	} )

	packages : PkgInfo[] = $derived.by( () => {

		if ( !this.#data ) return []

		const filter = new SiziumFilter( {
			...this.#data,
			packages : [ ...this.#data.packages ],
		} )
		const result = filter.run( {
			sort   : this.sortBy,
			filter : this.filter.trim() || undefined,
		} )

		return 'filtered' in result ? result.filtered : result.packages

	} )

	isFiltered : boolean = $derived( this.filter.trim().length > 0 )

	hasLifeCycleInstallScripts : boolean = $derived(
		this.packages.some( pkg => this.hasInstallScript( pkg ) ),
	)

	visiblePackages : PkgInfo[] = $derived( this.packages.slice( 0, this.#visible ) )
	hasMore         : boolean    = $derived( this.packages.length > this.#visible )
	remaining       : number     = $derived( Math.max( this.packages.length - this.#visible, 0 ) )

	data : PkgData | undefined = $derived.by( () => {

		const main = this.main
		if ( !this.#data || !main ) return undefined

		return {
			...this.#data,
			main,
			packages                   : this.packages,
			filtered                   : this.packages,
			filter                     : this.filter.trim() || undefined,
			isFiltered                 : this.isFiltered,
			hasLifeCycleInstallScripts : this.hasLifeCycleInstallScripts,
		} as PkgData

	} )

	resetVisible() {

		this.#visible = PAGE_SIZE

	}

	showMore() {

		this.#visible += PAGE_SIZE

	}

	hasInstallScript( pkg: PkgInfo ) {

		return Boolean( pkg.lifeCycleScripts && Object.keys( pkg.lifeCycleScripts ).includes( 'install' ) )

	}

	find( name: {
		name     : string
		version? : string
	} | string ) {

		if ( !this.#data ) return undefined
		const app = new SiziumFilter( this.#data )
		return app.find( name )

	}

	findById( id: string ) {

		if ( !this.#data ) return undefined
		return this.#data.packages.find( pkg => pkg.id === id )

	}

	#getSourceForToken( token: string ): SearchSource {

		if ( token.startsWith( LOCAL_DIR_TOKEN_PREFIX ) ) return 'local-dir'
		if ( token.startsWith( LOCAL_TOKEN_PREFIX ) || this.#localSources.has( token ) ) return 'local'
		if ( !parseNpmPackageUrl( token ) && isHttpUrl( token ) ) return 'url'
		return 'registry'

	}

	async #resolveToken( token: string ): Promise<ResolvedToken> {

		const local = this.#localSources.get( token )
		if ( local ) {

			const source: SearchSource = local.kind === 'dir' ? 'local-dir' : 'local'
			try {

				const data = await new SiziumLocal( local.json ).get()
				return {
					data,
					error : undefined,
					source,
					label : local.label,
				}

			}
			catch ( error ) {

				return {
					data  : undefined,
					error : formatError( error, token ),
					source,
					label : local.label,
				}

			}

		}

		const isLocalFile = token.startsWith( LOCAL_TOKEN_PREFIX )
		const isLocalDir  = token.startsWith( LOCAL_DIR_TOKEN_PREFIX )

		if ( isLocalFile || isLocalDir ) {

			const localName = token.slice( isLocalDir ? LOCAL_DIR_TOKEN_PREFIX.length : LOCAL_TOKEN_PREFIX.length )
			return {
				data  : undefined,
				error : isLocalDir
					? `Local project folder "${localName}" is not loaded in this session. Drop the project folder or choose it again to inspect it.`
					: `Local package "${localName}" is not loaded in this session. Drop its package.json or choose it again to inspect it.`,
				source : isLocalDir ? 'local-dir' : 'local',
				label  : token,
			}

		}

		const npmToken = parseNpmPackageUrl( token )

		if ( !npmToken && isHttpUrl( token ) ) {

			try {

				const data = await new SiziumLocal( token ).get()
				return {
					data,
					error  : undefined,
					source : 'url',
					label  : token,
				}

			}
			catch ( error ) {

				return {
					data   : undefined,
					error  : formatError( error, token ),
					source : 'url',
					label  : token,
				}

			}

		}

		const registryToken = npmToken || token
		const cached        = getCached( registryToken )

		if ( cached ) return {
			data   : cached,
			error  : undefined,
			source : 'registry',
			label  : registryToken,
		}

		try {

			const data = await new SiziumRegistry( registryToken ).get()
			setCached( registryToken, data )
			return {
				data,
				error  : undefined,
				source : 'registry',
				label  : registryToken,
			}

		}
		catch ( error ) {

			return {
				data   : undefined,
				error  : formatError( error, npmToken || token ),
				source : 'registry',
				label  : npmToken || token,
			}

		}

	}

	async search( opts: {
		push?      : boolean
		updateURL? : boolean
		value?     : string
		name?      : string
	} = {} ) {

		const raw    = ( opts.value ?? opts.name ?? this.query ).trim()
		const tokens = parseQueryTokens( raw )
		if ( !tokens.length ) return

		const normalized = tokens.join( ', ' )
		const requestId  = ++this.#requestId

		this.query          = normalized
		this.activeQuery    = normalized
		this.error          = undefined
		this.filter         = ''
		this.#lastSearch    = normalized
		this.#visible       = PAGE_SIZE
		this.#data          = undefined
		this.highlightedId  = undefined
		this.compareResults = []

		if ( opts.updateURL !== false ) this.#updateURL( opts.push ?? true )

		this.loading = true

		try {

			if ( tokens.length > 1 ) {

				this.compareResults = tokens.map( token => ( {
					query   : token,
					label   : token,
					source  : this.#getSourceForToken( token ),
					loading : true,
				} ) )

				const resolved = await Promise.all( tokens.map( async token => {

					const result = await this.#resolveToken( token )
					return {
						query : token,
						...result,
					}

				} ) )

				if ( requestId !== this.#requestId ) return

				this.compareResults = resolved.map( result => ( {
					query   : result.query,
					label   : result.label,
					source  : result.source,
					data    : result.data,
					error   : result.error,
					loading : false,
				} ) )
				return

			}

			const token  = tokens[0]
			const result = await this.#resolveToken( token )

			if ( requestId !== this.#requestId ) return

			this.source = result.source
			if ( result.data ) this.#data = result.data
			else if ( result.error ) this.error = result.error

		}
		catch ( error ) {

			if ( requestId === this.#requestId ) {

				this.compareResults = []
				this.error          = formatError( error, normalized )

			}

		}
		finally {

			if ( requestId === this.#requestId ) this.loading = false

		}

	}

	#prepareLocalFiles( files: LocalPackageFile[] ): PreparedLocalFile[] | undefined {

		const prepared: PreparedLocalFile[] = []

		for ( const file of files ) {

			const fileName = file.name || 'package.json'
			let parsed: unknown

			try {

				parsed = JSON.parse( file.content )

			}
			catch {

				this.error = `Could not read "${fileName}": the file must contain valid JSON.`
				return undefined

			}

			if (
				!parsed
				|| typeof parsed !== 'object'
				|| Array.isArray( parsed )
				|| typeof ( parsed as { name?: unknown } ).name !== 'string'
				|| !( parsed as { name: string } ).name.trim()
			) {

				this.error = `"${fileName}" must be a valid package.json with a "name" field.`
				return undefined

			}

			const packageJson = parsed as Record<string, unknown>
			if ( typeof packageJson.version !== 'string' || !packageJson.version.trim() )
				packageJson.version = '0.0.0'

			const prefix    = file.kind === 'dir' ? LOCAL_DIR_TOKEN_PREFIX : LOCAL_TOKEN_PREFIX
			const tokenName = ( file.kind === 'dir' ? file.sourceName : undefined )
				|| ( packageJson.name as string )
			const token     = `${prefix}${tokenName.trim().replace( /,/g, '-' )}`
			const id        = ( packageJson.name as string ).trim()
			const version   = ( packageJson.version as string ).trim()
			const label     = file.kind === 'dir' && file.sourceName
				? `${file.sourceName}/${fileName}`
				: fileName

			prepared.push( {
				token,
				source : {
					json : JSON.stringify( packageJson ),
					label,
					kind : file.kind,
					id,
					version,
				},
			} )

		}

		return prepared

	}

	async #commitLocalFiles( prepared: PreparedLocalFile[], overwrite: boolean ) {

		if ( !prepared.length ) return

		const currentTokens  = parseQueryTokens( this.query || this.activeQuery || '' )
		const replacedTokens = new Set<string>()

		if ( overwrite ) {

			const incomingKeys = new Set( prepared.map( item => `${item.source.id}@${item.source.version}` ) )
			for ( const [ token, source ] of [ ...this.#localSources.entries() ] ) {

				if ( !incomingKeys.has( `${source.id}@${source.version}` ) ) continue
				replacedTokens.add( token )
				this.#localSources.delete( token )

			}

		}

		for ( const item of prepared ) this.#localSources.set( item.token, item.source )

		const tokens = currentTokens.filter( token => !replacedTokens.has( token ) )
		const merged = [ ...new Set( [ ...tokens, ...prepared.map( item => item.token ) ] ) ]

		this.error = undefined
		await this.search( {
			value : merged.join( ', ' ),
			push  : true,
		} )

	}

	async addLocalFiles( files: LocalPackageFile[] ) {

		if ( !files.length ) return

		const prepared = this.#prepareLocalFiles( files )
		if ( !prepared ) return

		const conflicts: LocalConflict[] = []
		for ( const item of prepared ) {

			for ( const [ token, source ] of this.#localSources ) {

				if ( source.id !== item.source.id || source.version !== item.source.version ) continue
				conflicts.push( {
					token,
					id            : source.id,
					version       : source.version,
					existingLabel : source.label,
					incomingLabel : item.source.label,
				} )

			}

		}

		if ( conflicts.length ) {

			this.#pendingLocalFiles = prepared
			this.localConflict      = { items: conflicts }
			return

		}

		await this.#commitLocalFiles( prepared, false )

	}

	async resolveLocalConflict( overwrite: boolean ) {

		const pending           = this.#pendingLocalFiles
		this.#pendingLocalFiles = []
		this.localConflict      = undefined
		if ( !pending.length ) return

		if ( !overwrite ) {

			const existing = new Set( [ ...this.#localSources.values() ].map( source => `${source.id}@${source.version}` ) )
			const accepted = pending.filter( item => !existing.has( `${item.source.id}@${item.source.version}` ) )
			await this.#commitLocalFiles( accepted, false )
			return

		}

		await this.#commitLocalFiles( pending, true )

	}

	async selectCompare( query: string ) {

		this.query = query
		await this.search( {
			value : query,
			push  : true,
		} )

	}

	async goToPackage( target: string ) {

		if ( !browser || !this.#data ) return

		const raw = this.#data.packages.find( pkg => pkg.id === target )
			|| this.#data.packages.find( pkg => pkg.name === target )
		if ( !raw ) return

		if ( this.filter.trim() ) {

			this.filter = ''
			await tick()

		}

		const index = this.packages.findIndex( pkg => pkg.id === raw.id )
		if ( index === -1 ) return

		if ( index >= this.#visible ) {

			this.#visible = index + 1
			await tick()

		}

		const element = document.getElementById( raw.id )
		if ( !element ) return

		this.highlightedId = raw.id
		if ( this.#highlightTimer ) clearTimeout( this.#highlightTimer )
		this.#highlightTimer = setTimeout( () => {

			if ( this.highlightedId === raw.id ) this.highlightedId = undefined

		}, HIGHLIGHT_MS )

		element.scrollIntoView( {
			behavior : window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ? 'auto' : 'smooth',
			block    : 'center',
		} )

	}

	downloadJSON() {

		if ( !browser ) return

		if ( this.compareResults.length > 1 ) {

			const payload = {
				query       : this.activeQuery,
				generatedAt : new Date().toISOString(),
				results     : this.compareResults.map( result => ( {
					query  : result.query,
					label  : result.label,
					source : result.source,
					...( result.data ? { data: result.data } : {} ),
					...( result.error ? { error: result.error } : {} ),
				} ) ),
			}
			downloadJsonFile( `sizium-compare-${sanitizeFileName( this.activeQuery )}.json`, payload )
			return

		}

		if ( !this.#data ) return

		const main    = this.main
		const version = main?.version || 'latest'
		downloadJsonFile( `sizium-${sanitizeFileName( this.#data.id )}-${sanitizeFileName( version )}.json`, this.#data )

	}

	downloadPackageJSON( pkg: PkgInfo, rootData?: SiziumResponse ) {

		if ( !browser ) return

		const root    = rootData || this.#data
		const payload = {
			generatedAt : new Date().toISOString(),
			query       : this.activeQuery || root?.id || pkg.name,
			root        : root
				? {
					id         : root.id,
					size       : root.size,
					sizeKB     : root.sizeKB,
					sizeMB     : root.sizeMB,
					packageNum : root.packageNum,
				}
				: undefined,
			package : pkg,
		}

		downloadJsonFile(
			`sizium-${sanitizeFileName( pkg.name )}-${sanitizeFileName( pkg.version )}.json`,
			payload,
		)

	}

	#resetState() {

		this.#requestId++
		if ( this.#highlightTimer ) {

			clearTimeout( this.#highlightTimer )
			this.#highlightTimer = undefined

		}
		this.#data              = undefined
		this.compareResults     = []
		this.localConflict      = undefined
		this.#pendingLocalFiles = []
		this.#localSources.clear()
		this.#lastSearch   = ''
		this.activeQuery   = ''
		this.query         = ''
		this.loading       = false
		this.error         = undefined
		this.filter        = ''
		this.#visible      = PAGE_SIZE
		this.source        = 'registry'
		this.highlightedId = undefined

	}

	clear() {

		this.#resetState()
		this.#updateURL( false )

	}

	/**
	 * Synchronizes the state with the current URL. Called on initial load and
	 * whenever SvelteKit navigates (links, back/forward, shallow routing).
	 */
	async syncFromUrl() {

		if ( !browser ) return

		const params   = page.url.searchParams
		const search   = normalizeQuery( parseCache( params.get( this.ID.search ) || '' ) )
		const filter   = parseCache( params.get( this.ID.filter ) || '' )
		const sort     = params.get( this.ID.sort ) || ''
		const nextSort = isSortType( sort ) ? sort : SORT_DEFAULT

		this.sortBy = nextSort

		if ( search !== this.#lastSearch ) {

			if ( search ) {

				this.query = search
				await this.search( {
					value     : search,
					updateURL : false,
				} )
				if ( this.#lastSearch === search ) this.filter = filter

			}
			else {

				this.#resetState()
				this.filter = filter

			}

		}
		else {

			this.filter = filter

		}

	}

	/**
	 * Persists filter/sort changes to the URL without adding history entries.
	 */
	updateFilterSortURL() {

		if ( !browser ) return
		this.#updateURL( false )

	}

	#updateURL( push: boolean ) {

		if ( !browser ) return

		const current = new URL( window.location.href )
		const url     = new URL( current.href )
		const search  = this.#lastSearch.trim()

		if ( search ) url.searchParams.set( this.ID.search, search )
		else url.searchParams.delete( this.ID.search )

		if ( this.filter.trim() ) url.searchParams.set( this.ID.filter, this.filter.trim() )
		else url.searchParams.delete( this.ID.filter )

		if ( this.sortBy !== SORT_DEFAULT ) url.searchParams.set( this.ID.sort, this.sortBy )
		else url.searchParams.delete( this.ID.sort )

		const next = `${url.pathname}${url.search}${url.hash}`
		const prev = `${current.pathname}${current.search}${current.hash}`
		if ( next === prev ) return

		void goto( next, {
			replace : !push,
			reset   : false,
		} )
			.catch( () => {

				// Navigation errors are non-fatal here.

			} )

	}

}

class UserState {

	package : PackageState

	constructor() {

		this.package = new PackageState()

	}

}

export const userState = new UserState()
