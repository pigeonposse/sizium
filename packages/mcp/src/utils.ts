import { SiziumError } from '@sizium/core'

import type {
	PackageInfo,
	SiziumResponse,
} from '@sizium/core'

export type SizeInfo = {
	/** Size in bytes */
	bytes : number
	/** Size in kilobytes (1000 bytes) */
	kb    : number
	/** Size in megabytes (1000000 bytes) */
	mb    : number
}

export type ModuleInfo = {
	/** Whether the package is ESM */
	esm      : boolean
	/** Whether the package is CommonJS */
	commonjs : boolean
	/** Whether the package ships TypeScript types */
	types    : boolean
}

export type DependencyRange = {
	name  : string
	range : string
}

export type LifecycleScriptEntry = {
	package : string
	name    : string
	version : string
	level   : number
	script  : string
	command : string
}

export const round = ( value: number, digits = 3 ): number => {

	if ( !Number.isFinite( value ) ) return 0
	const factor = 10 ** digits
	return Math.round( value * factor ) / factor

}

export const toSizeInfo = ( bytes: number ): SizeInfo => ( {
	bytes,
	kb : round( bytes / 1000 ),
	mb : round( bytes / 1_000_000 ),
} )

export const toModuleInfo = ( pkg: PackageInfo ): ModuleInfo => ( {
	esm      : pkg.isESM,
	commonjs : pkg.isCommonJS,
	types    : pkg.types,
} )

export const getMainPackage = ( data: SiziumResponse ): PackageInfo | undefined => {

	return data.packages.find( pkg => pkg.level === 0 )
		|| data.packages.find( pkg => pkg.name === data.id )
		|| data.packages[0]

}

export const toDependencyList = ( dependencies?: Record<string, string | undefined> ): DependencyRange[] => {

	if ( !dependencies ) return []

	return Object.entries( dependencies )
		.filter( ( entry ): entry is [ string, string ] => typeof entry[1] === 'string' )
		.map( ( [ name, range ] ) => ( {
			name,
			range,
		} ) )
		.sort( ( a, b ) => a.name.localeCompare( b.name ) )

}

export const getInstallScriptEntries = ( data: SiziumResponse ): LifecycleScriptEntry[] => {

	const entries: LifecycleScriptEntry[] = []

	for ( const pkg of data.packages ) {

		if ( !pkg.lifeCycleScripts ) continue

		for ( const script of Object.keys( pkg.lifeCycleScripts ).sort() ) {

			const command = pkg.lifeCycleScripts[script as keyof typeof pkg.lifeCycleScripts]
			if ( typeof command !== 'string' || command.trim() === '' ) continue

			entries.push( {
				package : pkg.id,
				name    : pkg.name,
				version : pkg.version,
				level   : pkg.level,
				script,
				command,
			} )

		}

	}

	return entries.sort( ( a, b ) => {

		if ( a.level !== b.level ) return a.level - b.level
		const packageComparison = a.package.localeCompare( b.package )
		if ( packageComparison !== 0 ) return packageComparison
		return a.script.localeCompare( b.script )

	} )

}

export const countPackagesWithInstallScripts = ( entries: LifecycleScriptEntry[] ): number => {

	return new Set( entries.map( entry => entry.package ) ).size

}

export const normalizeLicense = ( license: unknown ): string | undefined => {

	if ( typeof license === 'string' ) {

		const trimmed = license.trim()
		return trimmed === '' ? undefined : trimmed

	}

	if ( license && typeof license === 'object' && 'type' in license && typeof license.type === 'string' ) {

		const trimmed = license.type.trim()
		return trimmed === '' ? undefined : trimmed

	}

	return undefined

}

export const encodePackageName = ( name: string ): string => {

	if ( name.startsWith( '@' ) )
		return name.split( '/' ).map( encodeURIComponent ).join( '/' )
	return encodeURIComponent( name )

}

export type PackageSpec = {
	name    : string
	version : string | undefined
}

const PACKAGE_NAME_RE = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/i
const VERSION_RE      = /^[^\s/@\\][^/@\\]{0,99}$/

const isValidVersion = ( version: string ) => version.trim().length > 0 && VERSION_RE.test( version )

export const parsePackageSpec = ( input: string, versionArg?: string ): PackageSpec => {

	if ( typeof input !== 'string' || input.trim() === '' )
		throw new Error( 'Package must be a non-empty string (for example: chalk, chalk@5, @scope/pkg@1.2.0).' )

	const raw = input.trim()
	let name: string,
		version: string | undefined

	if ( raw.startsWith( '@' ) ) {

		const firstSlash = raw.indexOf( '/' )
		if ( firstSlash === -1 )
			throw new Error( `Invalid package name: "${input}". Scoped packages must include a slash, for example @scope/pkg.` )

		const versionIndex = raw.indexOf( '@', firstSlash + 1 )
		name               = versionIndex === -1 ? raw : raw.slice( 0, versionIndex )
		version            = versionIndex === -1 ? undefined : raw.slice( versionIndex + 1 )

	}
	else {

		const versionIndex = raw.indexOf( '@' )
		name               = versionIndex === -1 ? raw : raw.slice( 0, versionIndex )
		version            = versionIndex === -1 ? undefined : raw.slice( versionIndex + 1 )

	}

	name = name.toLowerCase()

	if ( !PACKAGE_NAME_RE.test( name ) )
		throw new Error( `Invalid package name: "${name}". Use an npm package name, optionally with a version (for example: chalk@5).` )

	if ( version !== undefined && !isValidVersion( version ) )
		throw new Error( `Invalid package version or range: "${version}".` )

	const trimmedVersionArg = typeof versionArg === 'string' ? versionArg.trim() : ''
	if ( trimmedVersionArg !== '' && version !== undefined )
		throw new Error( 'Version was provided twice. Use either package@version or the version argument, not both.' )

	if ( trimmedVersionArg !== '' && !isValidVersion( trimmedVersionArg ) )
		throw new Error( `Invalid package version or range: "${versionArg}".` )

	return {
		name,
		version : version ?? ( trimmedVersionArg === '' ? undefined : trimmedVersionArg ),
	}

}

export const toPackageSpec = ( spec: PackageSpec ): string => {

	return spec.version ? `${spec.name}@${spec.version}` : spec.name

}

export const formatError = ( error: unknown ): string => {

	if ( error instanceof SiziumError && error.data?.msg ) return error.data.msg
	if ( error instanceof Error ) return error.message
	return String( error )

}

export const clampInt = ( value: number | undefined, fallback: number, min: number, max: number ): number => {

	if ( typeof value !== 'number' || !Number.isFinite( value ) ) return fallback
	return Math.min( max, Math.max( min, Math.trunc( value ) ) )

}
