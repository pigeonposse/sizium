import {
	maxSatisfying as versionMaxSatisfying,
	valid as versionValid,
} from 'semver'

import {
	getMainPackage,
	normalizeLicense,
	toModuleInfo,
} from './utils'

import type {
	ModuleInfo,
	SizeInfo,
} from './utils'
import type {
	PackageInfo,
	SiziumResponse,
} from '@sizium/core'

export type DependencyTreeNode = {
	id           : string
	name         : string
	version      : string
	sizeBytes    : number
	license?     : string
	module       : ModuleInfo
	level        : number
	dependencies : DependencyTreeNode[]
	truncated?   : boolean
	cycle?       : boolean
}

export type DependencyTreeResult = {
	root      : DependencyTreeNode
	nodeCount : number
	truncated : boolean
}

export type PackageSummary = {
	id        : string
	name      : string
	version   : string
	sizeBytes : number
	license?  : string
	level     : number
	module    : ModuleInfo
}

export const toPackageSummary = ( pkg: PackageInfo ): PackageSummary => {

	const license = normalizeLicense( pkg.license )

	return {
		id        : pkg.id,
		name      : pkg.name,
		version   : pkg.version,
		sizeBytes : pkg.unpackedSize,
		...( license ? { license } : {} ),
		level     : pkg.level,
		module    : toModuleInfo( pkg ),
	}

}

const indexPackagesByName = ( packages: PackageInfo[] ) => {

	const byName = new Map<string, PackageInfo[]>()
	for ( const pkg of packages ) {

		const current = byName.get( pkg.name ) || []
		current.push( pkg )
		byName.set( pkg.name, current )

	}
	return byName

}

const resolveDependency = (
	byName: Map<string, PackageInfo[]>,
	dependencyName: string,
	range: string,
): PackageInfo | undefined => {

	const candidates = byName.get( dependencyName )
	if ( !candidates || candidates.length === 0 ) return undefined

	const exact = candidates.find( pkg => pkg.version === range )
	if ( exact ) return exact

	const versions      = candidates.map( pkg => pkg.version )
	const validVersions = versions.filter( version => versionValid( version ) )

	try {

		const matched = versionMaxSatisfying( validVersions, range )
		if ( matched ) return candidates.find( pkg => pkg.version === matched )

	}
	catch {

		// Non-semver dependency specifier (git URL, alias, tag...): fall back to the first candidate.
	}

	return candidates[0]

}

export const buildDependencyTree = (
	data: SiziumResponse,
	options: {
		maxDepth? : number
		maxNodes? : number
	} = {},
): DependencyTreeResult => {

	const main = getMainPackage( data )
	if ( !main ) throw new Error( 'No packages found in Sizium response.' )

	const maxDepth = options.maxDepth ?? 8
	const maxNodes = options.maxNodes ?? 500
	const budget   = { nodes: 1 }
	const byName   = indexPackagesByName( data.packages )
	let truncated  = false

	const createNode = (
		pkg: PackageInfo,
		depth: number,
		ancestors: Set<string>,
	): DependencyTreeNode => {

		const license                  = normalizeLicense( pkg.license )
		const node: DependencyTreeNode = {
			id           : pkg.id,
			name         : pkg.name,
			version      : pkg.version,
			sizeBytes    : pkg.unpackedSize,
			...( license ? { license } : {} ),
			module       : toModuleInfo( pkg ),
			level        : pkg.level,
			dependencies : [],
		}

		const dependencyEntries = Object.entries( pkg.dependencies || {} )
			.filter( ( entry ): entry is [ string, string ] => typeof entry[1] === 'string' )
		if ( dependencyEntries.length === 0 ) return node

		if ( depth >= maxDepth ) {

			node.truncated = true
			truncated      = true
			return node

		}

		const nextAncestors = new Set( ancestors )
		nextAncestors.add( pkg.id )

		for ( const [ dependencyName, range ] of dependencyEntries.sort( ( [ a ], [ b ] ) => a.localeCompare( b ) ) ) {

			const target = resolveDependency( byName, dependencyName, range )
			if ( !target ) continue

			if ( budget.nodes >= maxNodes ) {

				node.truncated = true
				truncated      = true
				break

			}

			budget.nodes += 1

			if ( nextAncestors.has( target.id ) ) {

				const licenseValue = normalizeLicense( target.license )
				node.dependencies.push( {
					id           : target.id,
					name         : target.name,
					version      : target.version,
					sizeBytes    : target.unpackedSize,
					...( licenseValue ? { license: licenseValue } : {} ),
					module       : toModuleInfo( target ),
					level        : target.level,
					dependencies : [],
					cycle        : true,
				} )
				continue

			}

			node.dependencies.push( createNode( target, depth + 1, nextAncestors ) )

		}

		return node

	}

	const root = createNode( main, 0, new Set() )

	return {
		root,
		nodeCount : budget.nodes,
		truncated,
	}

}

export type {
	SizeInfo,
}
