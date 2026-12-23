import {
	maxSatisfying as versionMaxSatisfying,
	rcompare as versionRCompare,
	valid as versionValid,
} from 'semver'

import {
	encodePackageName,
	normalizeLicense,
} from './utils'

export type RegistryVersionMetadata = {
	name?        : string
	version?     : string
	description? : string
	license?     : unknown
	deprecated?  : string | boolean
	dist?         : {
		unpackedSize? : number | string
		tarball?      : string
	}
	dependencies? : Record<string, string>
	scripts?      : Record<string, string>
}

export type RegistryPackument = {
	'name'?        : string
	'description'? : string
	'license'?     : unknown
	'dist-tags'?   : Record<string, string>
	'versions'?    : Record<string, RegistryVersionMetadata>
}

export type RegistrySearchResultItem = {
	name         : string
	version      : string
	description? : string
	keywords     : string[]
	license?     : string
	date?        : string
	publisher?   : string
	links        : {
		npm         : string
		homepage?   : string
		repository? : string
		bugs?       : string
	}
	score : number
}

export type ResolvedRegistryPackage = {
	name                : string
	version             : string
	requestedVersion    : string
	description?        : string
	license?            : string
	deprecated          : boolean
	deprecationMessage? : string
	unpackedSizeBytes?  : number
	distTags            : Record<string, string>
	versionCount        : number
}

const REGISTRY_URL       = 'https://registry.npmjs.org'
const REQUEST_TIMEOUT_MS = 15_000

const toStringValue = ( value: unknown ): string | undefined => {

	return typeof value === 'string' && value.trim() !== '' ? value : undefined

}

const parseSize = ( value: unknown ): number | undefined => {

	if ( typeof value === 'number' && Number.isFinite( value ) ) return value
	if ( typeof value === 'string' ) {

		const parsed = Number( value )
		if ( Number.isFinite( parsed ) ) return parsed

	}
	return undefined

}

export const fetchPackument = async ( name: string ): Promise<RegistryPackument | null> => {

	const response = await fetch( `${REGISTRY_URL}/${encodePackageName( name )}`, {
		headers : { Accept: 'application/json' },
		signal  : AbortSignal.timeout( REQUEST_TIMEOUT_MS ),
	} )

	if ( response.status === 404 ) return null

	if ( !response.ok )
		throw new Error( `Failed to fetch npm registry metadata for "${name}" (HTTP ${response.status}).` )

	return await response.json() as RegistryPackument

}

export const resolveVersionFromPackument = (
	packument: RegistryPackument,
	requested?: string,
): string | undefined => {

	const distTags = packument['dist-tags'] || {}
	const versions = Object.keys( packument.versions || {} )
	const trimmed  = typeof requested === 'string' ? requested.trim() : ''
	const wanted   = trimmed === '' ? 'latest' : trimmed

	if ( wanted === 'latest' )
		return distTags.latest || [ ...versions ]
			.filter( version => versionValid( version ) )
			.sort( versionRCompare )[0]

	if ( distTags[wanted] ) return distTags[wanted]
	if ( versions.includes( wanted ) ) return wanted

	const cleaned = wanted.replace( /^v(?=\d)/, '' )
	if ( versions.includes( cleaned ) ) return cleaned

	const validVersions = versions.filter( version => versionValid( version ) )

	try {

		return versionMaxSatisfying( validVersions, wanted ) || undefined

	}
	catch {

		return undefined

	}

}

export const resolveRegistryPackage = async (
	name: string,
	requestedVersion?: string,
): Promise<ResolvedRegistryPackage | null> => {

	const packument = await fetchPackument( name )
	if ( !packument ) return null

	const version = resolveVersionFromPackument( packument, requestedVersion )
	if ( !version ) return null

	const metadata = packument.versions?.[version]
	if ( !metadata ) return null

	const distTags           = Object.fromEntries(
		Object.entries( packument['dist-tags'] || {} )
			.filter( ( [ , value ] ) => typeof value === 'string' ),
	)
	const deprecatedValue    = metadata.deprecated
	const deprecated         = deprecatedValue === true
		|| ( typeof deprecatedValue === 'string' && deprecatedValue.trim() !== '' )
	const deprecationMessage = typeof deprecatedValue === 'string' && deprecatedValue.trim() !== ''
		? deprecatedValue
		: undefined

	return {
		name,
		version,
		requestedVersion  : requestedVersion?.trim() || 'latest',
		description       : toStringValue( metadata.description ) ?? toStringValue( packument.description ),
		license           : normalizeLicense( metadata.license ) ?? normalizeLicense( packument.license ),
		deprecated,
		deprecationMessage,
		unpackedSizeBytes : parseSize( metadata.dist?.unpackedSize ),
		distTags,
		versionCount      : Object.keys( packument.versions || {} ).length,
	}

}

export const searchNpmRegistry = async (
	text: string,
	limit: number,
): Promise<{
	total   : number
	results : RegistrySearchResultItem[]
}> => {

	const url      = `${REGISTRY_URL}/-/v1/search?text=${encodeURIComponent( text )}&size=${limit}`
	const response = await fetch( url, {
		headers : { Accept: 'application/json' },
		signal  : AbortSignal.timeout( REQUEST_TIMEOUT_MS ),
	} )

	if ( !response.ok )
		throw new Error( `Failed to search the npm registry (HTTP ${response.status}).` )

	const payload = await response.json() as {
		total?   : number
		objects? : Array<{
			package?: {
				name?        : string
				version?     : string
				description? : string
				keywords?    : unknown
				license?     : unknown
				date?        : string
				publisher?   : { username?: string }
				links?       : {
					npm?        : string
					homepage?   : string
					repository? : string
					bugs?       : string
				}
			}
			score? : { final?: number }
		}>
	}

	const results = ( payload.objects || [] ).flatMap( item => {

		const pkg  = item.package
		const name = toStringValue( pkg?.name )
		if ( !pkg || !name ) return []

		const keywords = Array.isArray( pkg.keywords )
			? pkg.keywords.filter( ( keyword ): keyword is string => typeof keyword === 'string' )
			: []
		const links    = pkg.links || {}

		return [
			{
				name,
				version     : toStringValue( pkg.version ) || '',
				description : toStringValue( pkg.description ),
				keywords,
				license     : normalizeLicense( pkg.license ),
				date        : toStringValue( pkg.date ),
				publisher   : toStringValue( pkg.publisher?.username ),
				links       : {
					npm        : toStringValue( links.npm ) || `https://www.npmjs.com/package/${name}`,
					homepage   : toStringValue( links.homepage ),
					repository : toStringValue( links.repository ),
					bugs       : toStringValue( links.bugs ),
				},
				score : typeof item.score?.final === 'number' ? item.score.final : 0,
			},
		]

	} )

	return {
		total : typeof payload.total === 'number' ? payload.total : results.length,
		results,
	}

}
