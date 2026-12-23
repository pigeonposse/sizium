import { z } from 'zod'

import {
	resolveRegistryPackage,
	searchNpmRegistry,
} from '../registry'
import { searchPackageOutputSchema } from '../schemas'
import {
	clampInt,
	parsePackageSpec,
} from '../utils'
import {
	READ_ONLY_TOOL_ANNOTATIONS,
	toToolResult,
} from './tool-result'

import type {
	RegistrySearchResultItem,
	ResolvedRegistryPackage,
} from '../registry'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

export type SearchPackageInput = {
	query  : string
	limit? : number
}

export type SearchPackageResult = {
	query    : string
	total    : number
	resolved : ResolvedRegistryPackage | null
	results  : RegistrySearchResultItem[]
}

const tryParseSpec = ( query: string ) => {

	try {

		return parsePackageSpec( query )

	}
	catch {

		return undefined

	}

}

export const searchPackage = async ( input: SearchPackageInput ): Promise<SearchPackageResult> => {

	const query = input.query.trim()
	if ( query === '' ) throw new Error( 'query must be a non-empty string.' )

	const limit      = clampInt( input.limit, 10, 1, 25 )
	const spec       = tryParseSpec( query )
	const searchText = spec ? spec.name : query

	const [ search, resolved ] = await Promise.all( [
		searchNpmRegistry( searchText, limit ),
		spec
			? resolveRegistryPackage( spec.name, spec.version ).catch( () => null )
			: Promise.resolve( null ),
	] )

	return {
		query,
		total    : search.total,
		resolved : resolved,
		results  : search.results,
	}

}

export const registerSearchPackageTool = ( server: McpServer ) => {

	server.registerTool(
		'search_package',
		{
			title       : 'Search and resolve npm packages',
			description : 'Search the npm registry for packages and optionally resolve a package name/version (for example: chalk@5, zod@^4, @scope/pkg). Returns matching packages with latest version, description, license, links and score, plus exact version resolution when the query is a package spec.',
			inputSchema : {
				query : z.string().min( 1 ).max( 214 ).describe( 'Search text or package spec to resolve (for example: "react", "chalk@5", "@sveltejs/kit@^2").' ),
				limit : z.number().int().min( 1 ).max( 25 ).optional().describe( 'Maximum number of search results. Defaults to 10.' ),
			},
			outputSchema : searchPackageOutputSchema,
			annotations  : {
				...READ_ONLY_TOOL_ANNOTATIONS,
				title : 'Search and resolve npm packages',
			},
		},
		async ( args: SearchPackageInput ) => {

			return toToolResult( await searchPackage( args ) )

		},
	)

}
