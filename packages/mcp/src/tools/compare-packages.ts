import { SiziumRegistry } from '@sizium/core'
import { z }              from 'zod'

import { analyzeInstallScripts }       from '../risk'
import { comparePackagesOutputSchema } from '../schemas'
import {
	formatError,
	getMainPackage,
	normalizeLicense,
	parsePackageSpec,
	toModuleInfo,
	toPackageSpec,
	toSizeInfo,
} from '../utils'
import {
	READ_ONLY_TOOL_ANNOTATIONS,
	toToolResult,
} from './tool-result'

import type { RiskLevel } from '../risk'
import type { SizeInfo }  from '../utils'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

export type ComparePackagesInput = {
	packages : string[]
}

export type ComparePackagesItem = {
	input                    : string
	ok                       : boolean
	id?                      : string
	name?                    : string
	version?                 : string
	size?                    : SizeInfo
	packageNum?              : number
	module?                  : ReturnType<typeof toModuleInfo>
	license?                 : string
	directDependenciesCount? : number
	installScriptsCount?     : number
	risk?                    : RiskLevel
	rank?                    : number
	error?                   : string
}

export type ComparePackagesResult = {
	total     : number
	succeeded : number
	failed    : number
	results   : ComparePackagesItem[]
	ranking   : Array<{
		rank      : number
		id        : string
		name      : string
		version   : string
		sizeBytes : number
		sizeKB    : number
		sizeMB    : number
	}>
}

type LoadedItem = {
	item      : ComparePackagesItem
	sizeBytes : number
	main?     : NonNullable<ReturnType<typeof getMainPackage>>
}

export const comparePackages = async ( input: ComparePackagesInput ): Promise<ComparePackagesResult> => {

	const loaded = await Promise.all( input.packages.map( async ( rawInput ): Promise<LoadedItem> => {

		try {

			const spec = parsePackageSpec( rawInput )
			const data = await new SiziumRegistry( toPackageSpec( spec ) ).get()
			const main = getMainPackage( data )
			if ( !main ) throw new Error( 'No package data was returned.' )

			const analysis = analyzeInstallScripts( data )
			const license  = normalizeLicense( main.license )

			return {
				sizeBytes : data.size,
				main,
				item      : {
					input                   : rawInput,
					ok                      : true,
					id                      : data.id,
					name                    : main.name,
					version                 : main.version,
					size                    : toSizeInfo( data.size ),
					packageNum              : data.packageNum,
					module                  : toModuleInfo( main ),
					...( license ? { license } : {} ),
					directDependenciesCount : Object.keys( main.dependencies || {} ).length,
					installScriptsCount     : analysis.totalScripts,
					risk                    : analysis.risk,
				},
			}

		}
		catch ( error ) {

			return {
				sizeBytes : Number.POSITIVE_INFINITY,
				item      : {
					input : rawInput,
					ok    : false,
					error : formatError( error ),
				},
			}

		}

	} ) )

	const sorted = loaded
		.filter( loadedItem => loadedItem.item.ok && loadedItem.main )
		.sort( ( a, b ) => {

			if ( a.sizeBytes !== b.sizeBytes ) return a.sizeBytes - b.sizeBytes
			return ( a.item.id || '' ).localeCompare( b.item.id || '' )

		} )

	const ranking = sorted.map( ( loadedItem, index ) => {

		const rank           = index + 1
		loadedItem.item.rank = rank
		const size           = loadedItem.item.size as SizeInfo
		return {
			rank,
			id        : loadedItem.item.id || '',
			name      : loadedItem.item.name || '',
			version   : loadedItem.item.version || '',
			sizeBytes : size.bytes,
			sizeKB    : size.kb,
			sizeMB    : size.mb,
		}

	} )

	const results = loaded.map( loadedItem => loadedItem.item )

	return {
		total     : results.length,
		succeeded : ranking.length,
		failed    : results.length - ranking.length,
		results,
		ranking,
	}

}

export const registerComparePackagesTool = ( server: McpServer ) => {

	server.registerTool(
		'compare_packages',
		{
			title        : 'Compare npm packages',
			description  : 'Compare several npm packages side by side by total unpacked size, dependency count, module format, TypeScript types, license and install-script risk. Failed packages are reported individually. Reads npm registry metadata only.',
			inputSchema  : { packages: z.array( z.string().min( 1 ) ).min( 1 ).max( 10 ).describe( 'List of npm package specs to compare (for example: ["chalk", "picocolors@1"]). Up to 10 packages.' ) },
			outputSchema : comparePackagesOutputSchema,
			annotations  : {
				...READ_ONLY_TOOL_ANNOTATIONS,
				title : 'Compare npm packages',
			},
		},
		async ( args: ComparePackagesInput ) => {

			return toToolResult( await comparePackages( args ) )

		},
	)

}
