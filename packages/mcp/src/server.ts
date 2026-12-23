import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import pkg                                  from '../package.json' with { type: 'json' }
import { registerComparePackagesTool }      from './tools/compare-packages'
import { registerDetectInstallScriptsTool } from './tools/detect-install-scripts'
import { registerInspectPackageTool }       from './tools/inspect-package'
import { registerInspectPackageJsonTool }   from './tools/inspect-package-json'
import { registerSearchPackageTool }        from './tools/search-package'

export type SiziumMcpServerOptions = {
	/** Server implementation name sent to MCP clients. Defaults to the package name. */
	name?         : string
	/** Server implementation version sent to MCP clients. Defaults to the package version. */
	version?      : string
	/** Optional instructions sent to MCP clients. */
	instructions? : string
}

export const DEFAULT_INSTRUCTIONS = [
	'Sizium MCP server for inspecting npm packages before installing them.',
	'Use inspect_package for total size, dependency tree, module format, license and install scripts.',
	'Use compare_packages to rank several packages by size and metadata.',
	'Use inspect_package_json for local package.json files or remote package.json URLs.',
	'Use detect_install_scripts to review lifecycle script risk across a dependency tree.',
	'Use search_package to find npm packages or resolve a package name/version.',
	'All tools only read registry metadata or local package.json files. They never install or execute packages.',
].join( ' ' )

/**
 * Create a fresh Sizium MCP server with all Sizium tools registered.
 *
 * The returned server is not connected to any transport yet. Pass it to
 * `StdioServerTransport`, `StreamableHTTPServerTransport`, or an in-memory
 * transport in tests.
 *
 * @param   {SiziumMcpServerOptions} [options] - Optional server implementation metadata and instructions.
 * @returns {McpServer}                        Configured MCP server instance.
 */
export const createSiziumMcpServer = ( options: SiziumMcpServerOptions = {} ): McpServer => {

	const server = new McpServer(
		{
			name    : options.name ?? pkg.name,
			version : options.version ?? pkg.version,
		},
		{ instructions: options.instructions ?? DEFAULT_INSTRUCTIONS },
	)

	registerInspectPackageTool( server )
	registerComparePackagesTool( server )
	registerInspectPackageJsonTool( server )
	registerDetectInstallScriptsTool( server )
	registerSearchPackageTool( server )

	return server

}
