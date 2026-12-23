#!/usr/bin/env node

import pkg                  from '../package.json' with { type: 'json' }
import { startHttpServer }  from './http'
import { startStdioServer } from './stdio'

type TransportType = 'stdio' | 'http'

type CliOptions = {
	help      : boolean
	version   : boolean
	transport : TransportType
	host      : string
	port      : number
	path      : string
}

const getEnvTransport = (): TransportType => {

	const value = process.env.SIZIUM_MCP_TRANSPORT?.toLowerCase()
	return value === 'http' ? 'http' : 'stdio'

}

const getEnvPort = (): number => {

	const raw = process.env.SIZIUM_MCP_PORT
	if ( !raw ) return 1313
	const parsed = Number( raw )
	return Number.isInteger( parsed ) && parsed >= 0 && parsed <= 65535 ? parsed : 1313

}

const printHelp = () => {

	console.log( `${pkg.name} v${pkg.version}

${pkg.description}

Usage:
  sizium-mcp [options]

Options:
  --transport <stdio|http>  Transport to use. Default: stdio (or SIZIUM_MCP_TRANSPORT)
  --stdio                   Shorthand for --transport stdio
  --http                    Shorthand for --transport http
  --host <host>             HTTP host. Default: 127.0.0.1 (or SIZIUM_MCP_HOST)
  --port <port>             HTTP port. Default: 1313 (or SIZIUM_MCP_PORT)
  --path <path>             HTTP endpoint path. Default: /mcp (or SIZIUM_MCP_PATH)
  -h, --help                Show this help
  -v, --version             Show the version

MCP client config (stdio):
  {
    "mcpServers": {
      "sizium": {
        "command": "npx",
        "args": ["-y", "@sizium/mcp"]
      }
    }
  }

HTTP mode:
  npx @sizium/mcp --http --port 1313
  Endpoint: http://127.0.0.1:1313/mcp

More info: ${pkg.homepage}` )

}

const readOption = (
	args: string[],
	index: number,
	flag: string,
): { value : string
	nextIndex : number } | undefined => {

	const current = args[index]
	if ( current === flag ) {

		const value = args[index + 1]
		if ( !value || value.startsWith( '-' ) )
			throw new Error( `Missing value for ${flag}.` )
		return {
			value,
			nextIndex : index + 1,
		}

	}
	if ( current.startsWith( `${flag}=` ) ) {

		const value = current.slice( flag.length + 1 )
		if ( value === '' ) throw new Error( `Missing value for ${flag}.` )
		return {
			value,
			nextIndex : index,
		}

	}
	return undefined

}

const parseArgs = ( args: string[] ): CliOptions => {

	const options: CliOptions = {
		help      : false,
		version   : false,
		transport : getEnvTransport(),
		host      : process.env.SIZIUM_MCP_HOST || '127.0.0.1',
		port      : getEnvPort(),
		path      : process.env.SIZIUM_MCP_PATH || '/mcp',
	}

	for ( let index = 0; index < args.length; index++ ) {

		const arg = args[index]

		if ( arg === '-h' || arg === '--help' ) {

			options.help = true
			continue

		}
		if ( arg === '-v' || arg === '--version' ) {

			options.version = true
			continue

		}
		if ( arg === '--http' ) {

			options.transport = 'http'
			continue

		}
		if ( arg === '--stdio' ) {

			options.transport = 'stdio'
			continue

		}

		const transport = readOption( args, index, '--transport' )
		if ( transport ) {

			if ( transport.value !== 'stdio' && transport.value !== 'http' )
				throw new Error( `Invalid transport "${transport.value}". Use "stdio" or "http".` )
			options.transport = transport.value
			index             = transport.nextIndex
			continue

		}

		const host = readOption( args, index, '--host' )
		if ( host ) {

			options.host = host.value
			index        = host.nextIndex
			continue

		}

		const port = readOption( args, index, '--port' )
		if ( port ) {

			const parsed = Number( port.value )
			if ( !Number.isInteger( parsed ) || parsed < 0 || parsed > 65535 )
				throw new Error( `Invalid port "${port.value}". Use an integer between 0 and 65535.` )
			options.port = parsed
			index        = port.nextIndex
			continue

		}

		const path = readOption( args, index, '--path' )
		if ( path ) {

			options.path = path.value.startsWith( '/' ) ? path.value : `/${path.value}`
			index        = path.nextIndex
			continue

		}

		throw new Error( `Unknown argument: ${arg}` )

	}

	return options

}

const main = async () => {

	const options = parseArgs( process.argv.slice( 2 ) )

	if ( options.help ) {

		printHelp()
		return

	}

	if ( options.version ) {

		console.log( pkg.version )
		return

	}

	if ( options.transport === 'http' ) {

		const running = await startHttpServer( {
			host : options.host,
			port : options.port,
			path : options.path,
		} )
		console.error( `Sizium MCP server (HTTP) listening on ${running.url}` )
		const shutdown = async () => {

			await running.close()
			process.exit( 0 )

		}
		process.once( 'SIGINT', () => {

			void shutdown()

		} )
		process.once( 'SIGTERM', () => {

			void shutdown()

		} )
		return

	}

	const server = await startStdioServer()
	console.error( `Sizium MCP server running on stdio` )
	const shutdown = async () => {

		try {

			await server.close()

		}
		finally {

			process.exit( 0 )

		}

	}
	process.once( 'SIGINT', () => {

		void shutdown()

	} )
	process.once( 'SIGTERM', () => {

		void shutdown()

	} )

}

main().catch( error => {

	console.error( `Sizium MCP error: ${error instanceof Error ? error.message : String( error )}` )
	process.exit( 1 )

} )
