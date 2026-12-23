import {
	readFile,
	stat,
} from 'node:fs/promises'
import { homedir } from 'node:os'
import {
	isAbsolute,
	join,
	resolve,
} from 'node:path'

const MAX_PACKAGE_JSON_BYTES = 5 * 1024 * 1024
const REQUEST_TIMEOUT_MS     = 15_000

export type RawPackageJson = {
	name?                 : string
	version?              : string
	description?          : string
	license?              : unknown
	type?                 : string
	types?                : string
	typings?              : string
	scripts?              : Record<string, string>
	dependencies?         : Record<string, string>
	devDependencies?      : Record<string, string>
	peerDependencies?     : Record<string, string>
	optionalDependencies? : Record<string, string>
}

export const getRawScripts = ( raw: RawPackageJson ): Array<{
	name    : string
	command : string
}> => {

	if ( !raw.scripts || typeof raw.scripts !== 'object' || Array.isArray( raw.scripts ) ) return []

	return Object.entries( raw.scripts )
		.filter( ( entry ): entry is [ string, string ] => typeof entry[1] === 'string' )
		.map( ( [ name, command ] ) => ( {
			name,
			command,
		} ) )
		.sort( ( a, b ) => a.name.localeCompare( b.name ) )

}

const parseJsonObject = ( content: string, label: string ): RawPackageJson => {

	let parsed: unknown
	try {

		parsed = JSON.parse( content )

	}
	catch ( error ) {

		throw new Error( `Invalid JSON in ${label}: ${error instanceof Error ? error.message : String( error )}`, { cause: error } )

	}

	if ( !parsed || typeof parsed !== 'object' || Array.isArray( parsed ) )
		throw new Error( `Invalid package.json in ${label}: expected a JSON object.` )

	return parsed as RawPackageJson

}

const resolveLocalSource = ( source: string, cwd: string ): string => {

	const expanded = source === '~'
		? homedir()
		: source.startsWith( '~/' )
			? join( homedir(), source.slice( 2 ) )
			: source

	return isAbsolute( expanded ) ? expanded : resolve( cwd, expanded )

}

const loadFromUrl = async ( source: string ): Promise<RawPackageJson> => {

	let url: URL
	try {

		url = new URL( source )

	}
	catch {

		throw new Error( `Invalid URL: "${source}".` )

	}

	if ( url.protocol !== 'http:' && url.protocol !== 'https:' )
		throw new Error( `Unsupported URL protocol: "${url.protocol}". Only http: and https: are allowed.` )

	const response = await fetch( url, {
		headers : { Accept: 'application/json' },
		signal  : AbortSignal.timeout( REQUEST_TIMEOUT_MS ),
	} )

	if ( !response.ok )
		throw new Error( `Failed to fetch package.json from URL: HTTP ${response.status} ${response.statusText}` )

	const contentLength = Number( response.headers.get( 'content-length' ) )
	if ( Number.isFinite( contentLength ) && contentLength > MAX_PACKAGE_JSON_BYTES )
		throw new Error( `Remote package.json is too large (${contentLength} bytes). Maximum is ${MAX_PACKAGE_JSON_BYTES} bytes.` )

	const content = await response.text()
	if ( content.length > MAX_PACKAGE_JSON_BYTES )
		throw new Error( `Remote package.json is too large (${content.length} bytes). Maximum is ${MAX_PACKAGE_JSON_BYTES} bytes.` )

	return parseJsonObject( content, source )

}

export const loadPackageJson = async (
	source: string,
	options: { cwd?: string } = {},
): Promise<{
	raw    : RawPackageJson
	source : string
}> => {

	if ( typeof source !== 'string' || source.trim() === '' )
		throw new Error( 'source must be a non-empty path, URL, or JSON string.' )

	const trimmed = source.trim()

	if ( /^https?:\/\//i.test( trimmed ) ) {

		const raw = await loadFromUrl( trimmed )
		return {
			raw,
			source : trimmed,
		}

	}

	if ( trimmed.startsWith( '{' ) ) {

		const raw = parseJsonObject( trimmed, 'JSON string' )
		return {
			raw,
			source : 'inline JSON',
		}

	}

	const cwd        = options.cwd || process.cwd()
	let resolvedPath = resolveLocalSource( trimmed, cwd )

	try {

		let fileStat = await stat( resolvedPath )
		if ( fileStat.isDirectory() ) {

			resolvedPath = join( resolvedPath, 'package.json' )
			fileStat     = await stat( resolvedPath )

		}

		if ( !fileStat.isFile() )
			throw new Error( `not a file` )

		if ( fileStat.size > MAX_PACKAGE_JSON_BYTES )
			throw new Error( `file is too large (${fileStat.size} bytes). Maximum is ${MAX_PACKAGE_JSON_BYTES} bytes.` )

		const content = await readFile( resolvedPath, 'utf8' )
		const raw     = parseJsonObject( content, resolvedPath )
		return {
			raw,
			source : resolvedPath,
		}

	}
	catch ( error ) {

		throw new Error( `Could not read package.json from "${source}": ${error instanceof Error ? error.message : String( error )}`, { cause: error } )

	}

}

export const toCorePackageJson = ( raw: RawPackageJson ): RawPackageJson => {

	return {
		...raw,
		name    : typeof raw.name === 'string' && raw.name.trim() !== '' ? raw.name : 'unknown',
		version : typeof raw.version === 'string' && raw.version.trim() !== '' ? raw.version : '0.0.0',
	}

}
