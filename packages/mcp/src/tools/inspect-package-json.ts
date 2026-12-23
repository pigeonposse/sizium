import { SiziumLocal } from '@sizium/core'
import { z }           from 'zod'

import {
	getRawScripts,
	loadPackageJson,
	toCorePackageJson,
} from '../package-json'
import { inspectPackageJsonOutputSchema } from '../schemas'
import {
	buildDependencyTree,
	toPackageSummary,
} from '../tree'
import {
	clampInt,
	countPackagesWithInstallScripts,
	getInstallScriptEntries,
	getMainPackage,
	normalizeLicense,
	toDependencyList,
	toModuleInfo,
	toSizeInfo,
} from '../utils'
import {
	READ_ONLY_TOOL_ANNOTATIONS,
	toToolResult,
} from './tool-result'

import type { PackageSummary } from '../tree'
import type { McpServer }      from '@modelcontextprotocol/sdk/server/mcp.js'

export type InspectPackageJsonInput = {
	source           : string
	includeTree?     : boolean
	maxDepth?        : number
	maxNodes?        : number
	includePackages? : boolean
}

export type InspectPackageJsonResult = {
	source       : string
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
	dependencies               : ReturnType<typeof toDependencyList>
	devDependencies            : ReturnType<typeof toDependencyList>
	peerDependencies           : ReturnType<typeof toDependencyList>
	optionalDependencies       : ReturnType<typeof toDependencyList>
	scripts                    : ReturnType<typeof getRawScripts>
	installScripts             : ReturnType<typeof getInstallScriptEntries>
	installScriptsCount        : number
	packagesWithInstallScripts : number
	dependencyTree?            : ReturnType<typeof buildDependencyTree>['root']
	treeTruncated              : boolean
	treeNodeCount              : number
	packages?                  : PackageSummary[]
}

export const inspectPackageJson = async ( input: InspectPackageJsonInput ): Promise<InspectPackageJsonResult> => {

	const loaded = await loadPackageJson( input.source )
	const data   = await new SiziumLocal( JSON.stringify( toCorePackageJson( loaded.raw ) ) ).get()
	const main   = getMainPackage( data )
	if ( !main ) throw new Error( 'No package data was returned.' )

	const scripts     = getInstallScriptEntries( data )
	const includeTree = input.includeTree !== false
	const tree        = includeTree
		? buildDependencyTree( data, {
			maxDepth : clampInt( input.maxDepth, 8, 1, 30 ),
			maxNodes : clampInt( input.maxNodes, 500, 1, 5000 ),
		} )
		: undefined
	const license     = normalizeLicense( main.license ) ?? normalizeLicense( loaded.raw.license )

	return {
		source                     : loaded.source,
		id                         : data.id,
		name                       : main.name,
		version                    : main.version,
		...( main.description ? { description: main.description } : {} ),
		...( license ? { license } : {} ),
		size                       : toSizeInfo( data.size ),
		packageNum                 : data.packageNum,
		module                     : toModuleInfo( main ),
		...( main.author ? { author: main.author } : {} ),
		dependencies               : toDependencyList( loaded.raw.dependencies ),
		devDependencies            : toDependencyList( loaded.raw.devDependencies ),
		peerDependencies           : toDependencyList( loaded.raw.peerDependencies ),
		optionalDependencies       : toDependencyList( loaded.raw.optionalDependencies ),
		scripts                    : getRawScripts( loaded.raw ),
		installScripts             : scripts,
		installScriptsCount        : scripts.length,
		packagesWithInstallScripts : countPackagesWithInstallScripts( scripts ),
		...( tree ? { dependencyTree: tree.root } : {} ),
		treeTruncated              : tree?.truncated ?? false,
		treeNodeCount              : tree?.nodeCount ?? 0,
		...( input.includePackages ? { packages: data.packages.map( toPackageSummary ) } : {} ),
	}

}

export const registerInspectPackageJsonTool = ( server: McpServer ) => {

	server.registerTool(
		'inspect_package_json',
		{
			title       : 'Inspect package.json',
			description : 'Analyze a local package.json (file path or directory), a remote package.json URL, or an inline JSON string. Returns package metadata, total dependency size, module format, dependencies, scripts and install-script summary. Reads metadata only and never installs dependencies.',
			inputSchema : {
				source          : z.string().min( 1 ).describe( 'Path to a package.json or directory, an http(s) URL to a package.json, or an inline JSON string.' ),
				includeTree     : z.boolean().optional().describe( 'Include the resolved dependency tree. Defaults to true.' ),
				maxDepth        : z.number().int().min( 1 ).max( 30 ).optional().describe( 'Maximum dependency tree depth. Defaults to 8.' ),
				maxNodes        : z.number().int().min( 1 ).max( 5000 ).optional().describe( 'Maximum dependency tree nodes. Defaults to 500.' ),
				includePackages : z.boolean().optional().describe( 'Include a compact summary of every package in the dependency tree. Defaults to false.' ),
			},
			outputSchema : inspectPackageJsonOutputSchema,
			annotations  : {
				...READ_ONLY_TOOL_ANNOTATIONS,
				title : 'Inspect package.json',
			},
		},
		async ( args: InspectPackageJsonInput ) => {

			return toToolResult( await inspectPackageJson( args ) )

		},
	)

}
