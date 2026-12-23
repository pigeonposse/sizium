import { Client }                        from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import {
	describe,
	expect,
	it,
} from 'vitest'

import { startHttpServer } from './http'

describe( 'HTTP transport', () => {

	it( 'serves MCP tools over Streamable HTTP', async () => {

		const running = await startHttpServer( {
			host : '127.0.0.1',
			port : 0,
			path : '/mcp',
		} )
		const client  = new Client( {
			name    : 'http-test-client',
			version : '0.0.0',
		} )

		try {

			const transport = new StreamableHTTPClientTransport( new URL( running.url ) )
			await client.connect( transport )

			const tools = await client.listTools()
			expect( tools.tools.map( tool => tool.name ) ).toContain( 'inspect_package' )

			const result = await client.callTool( {
				name      : 'inspect_package_json',
				arguments : {
					source : JSON.stringify( {
						name    : 'http-demo',
						version : '1.0.0',
					} ),
				},
			} )
			expect( result.structuredContent ).toMatchObject( {
				id         : 'http-demo',
				packageNum : 1,
			} )

		}
		finally {

			await client.close()
			await running.close()

		}

	} )

	it( 'rejects unknown paths and requests without a valid session', async () => {

		const running = await startHttpServer( {
			host : '127.0.0.1',
			port : 0,
			path : '/mcp',
		} )

		try {

			const notFound = await fetch( `${running.url.replace( '/mcp', '/nope' )}` )
			expect( notFound.status ).toBe( 404 )

			const badRequest = await fetch( running.url, {
				method  : 'POST',
				headers : { 'content-type': 'application/json' },
				body    : JSON.stringify( {
					jsonrpc : '2.0',
					id      : 1,
					method  : 'tools/list',
				} ),
			} )
			expect( badRequest.status ).toBe( 400 )
			expect( await badRequest.json() ).toMatchObject( {
				jsonrpc : '2.0',
				error   : { code: -32000 },
			} )

			const badBody = await fetch( running.url, {
				method  : 'POST',
				headers : { 'content-type': 'application/json' },
				body    : '{invalid',
			} )
			expect( badBody.status ).toBe( 400 )

		}
		finally {

			await running.close()

		}

	} )

} )
