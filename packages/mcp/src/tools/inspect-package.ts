import { SiziumRegistry } from '@sizium/core'
import { z }              from 'zod'

import { inspectPackageOutputSchema } from '../schemas'
import { buildDependencyTree }        from '../tree'
import {
	clampInt,
	countPackagesWithInstallScripts,
	getInstallScriptEntries,
	getMainPackage,
	normalizeLicense,
	parsePackageSpec,
	toDependencyList,
	toModuleInfo,
	toPackageSpec,
	toSizeInfo,
} from '../utils'
import {
	READ_ONLY_TOOL_ANNOTATIONS,
	toToolResult,
} from './tool-result'

import type { PackageSummary } from '../tree'
import type { McpServer }      from '@modelcontextprotocol/sdk/server/mcp.js'

export type InspectPackageInput = {
	package          : string
	version?         : string
	includeTree?     : boolean
	maxDepth?        : number
	maxNodes?        : number
	includePackages? : boolean
}

export type InspectPackageResult = {
	id           : string
	name         : string
	version      : string
	description? : string
	license?     : string
	size         : ReturnType<typeof toSizeInfo>
	packageNum   : number
	module       : ReturnType<typeof toModuleInfo>
	author?                    : { name : string
		url                                : string }
	urls                       : { npm : string
		homepage?                         : string
		repository?                       : string
		funding?                          : string
		unpkg?                            : string }
	directDependencies         : ReturnType<typeof toDependencyList>
	devDependenciesCount       : number
	installScripts             : ReturnType<typeof getInstallScriptEntries>
	installScriptsCount        : number
	packagesWithInstallScripts : number
	dependencyTree?            : ReturnType<typeof buildDependencyTree>['root']
	treeTruncated              : boolean
	treeNodeCount              : number
	packages?                  : PackageSummary[]
}

export const inspectPackage = async ( input: InspectPackageInput ): Promise<InspectPackageResult> => {

	const spec = parsePackageSpec( input.package, input.version )
	const data = await new SiziumRegistry( toPackageSpec( spec ) ).get()
	const main = getMainPackage( data )
	if ( !main ) throw new Error( 'No package data was returned.' )

	const scripts     = getInstallScriptEntries( data )
	const includeTree = input.includeTree !== false
	const tree        = includeTree
		? buildDependencyTree( data, {
			maxDepth : clampInt( input.maxDepth, 8, 1, 30 ),
			maxNodes : clampInt( input.maxNodes, 500, 1, 5000 ),
		} )
		: undefined
	const license     = normalizeLicense( main.license )
	const urls        = {
		npm : main.url.npm,
		...( main.url.homepage ? { homepage: main.url.homepage } : {} ),
		...( main.url.repository ? { repository: main.url.repository } : {} ),
		...( main.url.funding ? { funding: main.url.funding } : {} ),
		...( main.url.unpkg ? { unpkg: main.url.unpkg } : {} ),
	}

	return {
		id                         : data.id,
		name                       : main.name,
		version                    : main.version,
		...( main.description ? { description: main.description } : {} ),
		...( license ? { license } : {} ),
		size                       : toSizeInfo( data.size ),
		packageNum                 : data.packageNum,
		module                     : toModuleInfo( main ),
		...( main.author ? { author: main.author } : {} ),
		urls,
		directDependencies         : toDependencyList( main.dependencies ),
		devDependenciesCount       : Object.keys( main.devDependencies || {} ).length,
		installScripts             : scripts,
		installScriptsCount        : scripts.length,
		packagesWithInstallScripts : countPackagesWithInstallScripts( scripts ),
		...( tree ? { dependencyTree: tree.root } : {} ),
		treeTruncated              : tree?.truncated ?? false,
		treeNodeCount              : tree?.nodeCount ?? 0,
		...( input.includePackages
			? {
				packages : data.packages.map( pkg => {

					const pkgLicense = normalizeLicense( pkg.license )
					return {
						id        : pkg.id,
						name      : pkg.name,
						version   : pkg.version,
						sizeBytes : pkg.unpackedSize,
						...( pkgLicense ? { license: pkgLicense } : {} ),
						level     : pkg.level,
						module    : toModuleInfo( pkg ),
					}

				} ),
			}
			: {} ),
	}

}

export const registerInspectPackageTool = ( server: McpServer ) => {

	server.registerTool(
		'inspect_package',
		{
			title       : 'Inspect npm package',
			description : 'Inspect an npm package before installing it: total unpacked size (including the full dependency tree), module format, TypeScript types, license, direct dependencies and lifecycle/install scripts. Reads npm registry metadata only and never installs or executes the package.',
			inputSchema : {
				package         : z.string().min( 1 ).describe( 'npm package name or spec, with optional version/range (for example: chalk, chalk@5, @scope/pkg@1.2.0).' ),
				version         : z.string().min( 1 ).optional().describe( 'Optional version or semver range when not included in package.' ),
				includeTree     : z.boolean().optional().describe( 'Include the nested dependency tree. Defaults to true.' ),
				maxDepth        : z.number().int().min( 1 ).max( 30 ).optional().describe( 'Maximum dependency tree depth. Defaults to 8.' ),
				maxNodes        : z.number().int().min( 1 ).max( 5000 ).optional().describe( 'Maximum dependency tree nodes. Defaults to 500.' ),
				includePackages : z.boolean().optional().describe( 'Include a compact summary of every package in the dependency tree. Defaults to false.' ),
			},
			outputSchema : inspectPackageOutputSchema,
			annotations  : {
				...READ_ONLY_TOOL_ANNOTATIONS,
				title : 'Inspect npm package',
			},
		},
		async ( args: InspectPackageInput ) => {

			return toToolResult( await inspectPackage( args ) )

		},
	)

}
