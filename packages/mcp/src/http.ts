import { StreamableHTTPServerTransport }    from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { isInitializeRequest }              from '@modelcontextprotocol/sdk/types.js'
import { randomUUID }                       from 'node:crypto'
import { createServer as createHttpServer } from 'node:http'

import { createSiziumMcpServer } from './server'

import type { SiziumMcpServerOptions } from './server'
import type { McpServer }              from '@modelcontextprotocol/sdk/server/mcp.js'
import type {
	IncomingMessage,
	ServerResponse,
} from 'node:http'

export type HttpMcpServerOptions = SiziumMcpServerOptions & {
	/** Host to bind. Defaults to 127.0.0.1 (local-only). */
	host?         : string
	/** Port to listen on. Use 0 for a random free port. Defaults to 1313. */
	port?         : number
	/** HTTP path for the MCP endpoint. Defaults to /mcp. */
	path?         : string
	/** Return JSON responses instead of SSE streams. Defaults to true. */
	jsonResponse? : boolean
	/** Maximum number of concurrent sessions. Defaults to 100. */
	maxSessions?  : number
	/** Maximum request body size in bytes. Defaults to 4 MiB. */
	maxBodyBytes? : number
}

export type RunningHttpServer = {
	server : ReturnType<typeof createHttpServer>
	host   : string
	port   : number
	path   : string
	url    : string
	close  : () => Promise<void>
}

type Session = {
	server    : McpServer
	transport : StreamableHTTPServerTransport
}

const DEFAULT_HOST           = '127.0.0.1'
const DEFAULT_PORT           = 1313
const DEFAULT_PATH           = '/mcp'
const DEFAULT_MAX_SESSIONS   = 100
const DEFAULT_MAX_BODY_BYTES = 4 * 1024 * 1024

class RequestBodyError extends Error {

	statusCode : number

	constructor( statusCode: number, message: string ) {

		super( message )
		this.statusCode = statusCode

	}

}

const readJsonBody = async ( req: IncomingMessage, maxBytes: number ): Promise<unknown> => {

	const chunks: Buffer[] = []
	let size               = 0

	for await ( const chunk of req ) {

		const buffer = Buffer.isBuffer( chunk ) ? chunk : Buffer.from( chunk )
		size        += buffer.length
		if ( size > maxBytes ) throw new RequestBodyError( 413, `Request body exceeds ${maxBytes} bytes.` )
		chunks.push( buffer )

	}

	const content = Buffer.concat( chunks ).toString( 'utf8' ).trim()
	if ( content === '' ) throw new RequestBodyError( 400, 'Request body is empty.' )

	try {

		return JSON.parse( content )

	}
	catch {

		throw new RequestBodyError( 400, 'Request body must be valid JSON.' )

	}

}

const sendJson = (
	res: ServerResponse,
	status: number,
	payload: unknown,
	extraHeaders: Record<string, string> = {},
) => {

	if ( res.headersSent ) return
	res.writeHead( status, {
		'content-type' : 'application/json; charset=utf-8',
		...extraHeaders,
	} )
	res.end( JSON.stringify( payload ) )

}

const sendJsonRpcError = (
	res: ServerResponse,
	status: number,
	code: number,
	message: string,
) => {

	sendJson( res, status, {
		jsonrpc : '2.0',
		error   : {
			code,
			message,
		},
		id : null,
	} )

}

const getHeader = ( req: IncomingMessage, name: string ): string | undefined => {

	const value = req.headers[name]
	if ( Array.isArray( value ) ) return value[0]
	return value

}

/**
 * Start the Sizium MCP server over Streamable HTTP (Node.js `http`).
 *
 * Sessions are managed in memory. Bind to localhost by default; if you expose
 * the server remotely, add your own authentication and origin checks.
 *
 * @param   {HttpMcpServerOptions}       [options] - HTTP server and MCP server options.
 * @returns {Promise<RunningHttpServer>}           Running server handle with its URL and close function.
 */
export const startHttpServer = async ( options: HttpMcpServerOptions = {} ): Promise<RunningHttpServer> => {

	const host         = options.host ?? DEFAULT_HOST
	const port         = options.port ?? DEFAULT_PORT
	const rawPath      = options.path ?? DEFAULT_PATH
	const path         = rawPath.startsWith( '/' ) ? rawPath : `/${rawPath}`
	const maxSessions  = Math.max( 1, options.maxSessions ?? DEFAULT_MAX_SESSIONS )
	const maxBodyBytes = Math.max( 1024, options.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES )
	const sessions     = new Map<string, Session>()

	const closeSessions = async () => {

		const active = [ ...sessions.values() ]
		sessions.clear()
		await Promise.allSettled( active.map( async session => {

			try {

				await session.transport.close()

			}
			catch {

				// ignore transport close errors

			}
			try {

				await session.server.close()

			}
			catch {

				// ignore server close errors

			}

		} ) )

	}

	const createSession = async (): Promise<Session> => {

		const server                                   = createSiziumMcpServer( options )
		const transport: StreamableHTTPServerTransport = new StreamableHTTPServerTransport( {
			sessionIdGenerator   : () => randomUUID(),
			enableJsonResponse   : options.jsonResponse ?? true,
			onsessioninitialized : sessionId => {

				sessions.set( sessionId, {
					server,
					transport,
				} )

			},
		} )

		transport.onclose = () => {

			const sessionId = transport.sessionId
			if ( sessionId && sessions.has( sessionId ) ) sessions.delete( sessionId )

		}

		await server.connect( transport )
		return {
			server,
			transport,
		}

	}

	const handleRequest = async ( req: IncomingMessage, res: ServerResponse ) => {

		const method = ( req.method || 'GET' ).toUpperCase()
		const url    = new URL( req.url || '/', `http://${host}` )
		if ( url.pathname !== path ) {

			sendJson( res, 404, { error: 'Not found' } )
			return

		}

		if ( method === 'POST' ) {

			const sessionId = getHeader( req, 'mcp-session-id' )
			let body: unknown

			try {

				body = await readJsonBody( req, maxBodyBytes )

			}
			catch ( error ) {

				const status  = error instanceof RequestBodyError ? error.statusCode : 400
				const message = error instanceof Error ? error.message : 'Invalid request body.'
				sendJsonRpcError( res, status, status === 413 ? -32000 : -32700, message )
				return

			}

			try {

				if ( sessionId ) {

					const session = sessions.get( sessionId )
					if ( !session ) {

						sendJsonRpcError( res, 404, -32001, 'Session not found.' )
						return

					}
					await session.transport.handleRequest( req, res, body )
					return

				}

				if ( !isInitializeRequest( body ) ) {

					sendJsonRpcError( res, 400, -32000, 'Bad Request: missing mcp-session-id header for a non-initialize request.' )
					return

				}

				if ( sessions.size >= maxSessions ) {

					sendJsonRpcError( res, 503, -32000, 'Too many open MCP sessions.' )
					return

				}

				const session = await createSession()
				try {

					await session.transport.handleRequest( req, res, body )

				}
				catch ( error ) {

					sessions.delete( session.transport.sessionId || '' )
					try {

						await session.transport.close()
						await session.server.close()

					}
					catch {

						// ignore cleanup errors

					}
					throw error

				}

			}
			catch ( error ) {

				if ( !res.headersSent ) {

					sendJsonRpcError(
						res,
						500,
						-32603,
						error instanceof Error ? error.message : 'Internal server error.',
					)

				}

			}
			return

		}

		if ( method === 'GET' || method === 'DELETE' ) {

			const sessionId = getHeader( req, 'mcp-session-id' )
			if ( !sessionId ) {

				sendJsonRpcError( res, 400, -32000, 'Missing mcp-session-id header.' )
				return

			}

			const session = sessions.get( sessionId )
			if ( !session ) {

				sendJsonRpcError( res, 404, -32001, 'Session not found.' )
				return

			}

			try {

				await session.transport.handleRequest( req, res )

			}
			catch ( error ) {

				if ( !res.headersSent ) {

					sendJsonRpcError(
						res,
						500,
						-32603,
						error instanceof Error ? error.message : 'Internal server error.',
					)

				}

			}
			return

		}

		res.setHeader( 'Allow', 'GET, POST, DELETE' )
		sendJson( res, 405, { error: 'Method not allowed' } )

	}

	const httpServer = createHttpServer( ( req, res ) => {

		void handleRequest( req, res )

	} )

	httpServer.on( 'clientError', ( error, socket ) => {

		if ( socket.writable ) socket.end( 'HTTP/1.1 400 Bad Request\r\n\r\n' )
		void error

	} )

	await new Promise<void>( ( resolve, reject ) => {

		const onError     = ( error: Error ) => {

			httpServer.off( 'listening', onListening )
			reject( error )

		}
		const onListening = () => {

			httpServer.off( 'error', onError )
			resolve()

		}
		httpServer.once( 'error', onError )
		httpServer.once( 'listening', onListening )
		httpServer.listen( port, host )

	} )

	const address     = httpServer.address()
	const actualPort  = typeof address === 'object' && address ? address.port : port
	const displayHost = host === '0.0.0.0' || host === '::' ? '127.0.0.1' : host
	const url         = `http://${displayHost.includes( ':' ) ? `[${displayHost}]` : displayHost}:${actualPort}${path}`

	const close = async () => {

		await closeSessions()
		await new Promise<void>( resolve => {

			httpServer.close( () => resolve() )
			httpServer.closeAllConnections?.()

		} )

	}

	return {
		server : httpServer,
		host,
		port   : actualPort,
		path,
		url,
		close,
	}

}
