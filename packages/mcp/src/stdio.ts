import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'

import { createSiziumMcpServer } from './server'

import type { SiziumMcpServerOptions } from './server'
import type { McpServer }              from '@modelcontextprotocol/sdk/server/mcp.js'

/**
 * Start the Sizium MCP server over stdio.
 *
 * In stdio mode, stdout is reserved for MCP JSON-RPC messages. Never write
 * logs to stdout from tools or server code.
 *
 * @param   {SiziumMcpServerOptions} [options] - Optional server implementation metadata and instructions.
 * @returns {Promise<McpServer>}               Connected MCP server instance.
 */
export const startStdioServer = async ( options: SiziumMcpServerOptions = {} ) => {

	const server    = createSiziumMcpServer( options )
	const transport = new StdioServerTransport()

	await server.connect( transport )
	return server

}
