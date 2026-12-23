import {
	Sizium,
	SiziumError,
} from '@sizium/core'

import {
	bold,
	dim,
	red,
	underline,
} from './_shared/color'
import {
	existsFlag,
	exit,
	getFlagValue,
	getPositionalValues,
} from './_shared/process'
import {
	description,
	documentationURL,
	GLOBBAL_OPTIONS,
	name,
	OPTIONS,
	RES_TYPE,
	version,
} from './const'
import { printHelp } from './help'
import { updater }   from './up'

import type { SiziumResponse } from '@sizium/core'

type ResType = typeof RES_TYPE[keyof typeof RES_TYPE]

type LoadedResult = {
	input  : string
	data?  : SiziumResponse
	error? : string
}

const formatError = ( error: unknown ) => {

	if ( error instanceof SiziumError ) {

		if ( error.data ) return `${error.data.msg} (Error id: ${error.message})`
		return `Unexpected error: ${error.message}`

	}

	return error instanceof Error ? error.message : 'Unexpected error'

}

const parseInputs = ( input: string ) => {

	return input.split( ',' ).map( value => value.trim() ).filter( Boolean )

}

const getMainPackage = ( data: SiziumResponse ) => {

	return data.packages.find( pkg => pkg.name === data.id && pkg.level === 0 )
		|| data.packages.find( pkg => pkg.name === data.id )
		|| data.packages[0]

}

const printSingle = ( data: SiziumResponse, res: ResType | undefined ) => {

	if ( res === RES_TYPE.SIZE ) {

		console.log( `${data.sizeKB}kb | ${data.sizeMB}mb` )
		return

	}

	if ( res === RES_TYPE.INFO || res === RES_TYPE.MIN_INFO ) {

		console.log( underline( bold( data.id ) ) + '\n' )
		const pkgInfo = [
			[ 'Size KB', parseFloat( data.sizeKB.toFixed( 2 ) ) ],
			[ 'Size MB', parseFloat( data.sizeMB.toFixed( 2 ) ) ],
			[ 'Packages installed', data.packageNum ],
		]
		console.log( pkgInfo.map( ( [ label, value ] ) => `${label}: ${dim( String( value ) )}` ).join( '\n' ) + '\n' )

		if ( res === RES_TYPE.MIN_INFO ) return

		const info: { [name: string]: {
			kb     : number
			mb     : number
			level? : number
		} } = {}
		for ( let i = 0; i < data.packages.length; i++ ) {

			const pkg      = data.packages[i]
			info[pkg.name] = {
				kb    : parseFloat( pkg.unpackedSizeKB.toFixed( 2 ) ),
				mb    : parseFloat( pkg.unpackedSizeMB.toFixed( 2 ) ),
				level : pkg.level,
			}

		}

		if ( Object.keys( info ).length ) {

			const sorted = Object.entries( info )
				.sort( ( a, b ) => b[1].kb - a[1].kb )
				.reduce( ( acc, [ pkgName, value ] ) => {

					acc[pkgName] = value
					return acc

				}, {} as typeof info )

			console.table( sorted )

		}

		console.log( `\nMore details: `, dim( `https://sizium.pigeonposse.com/?s=${data.id}` ) )
		return

	}

	if ( res === RES_TYPE.JSON ) console.log( JSON.stringify( data ) )
	else console.dir( data, { depth: Infinity } )

}

const printComparison = ( loaded: LoadedResult[], res: ResType | undefined ) => {

	const failures = loaded.filter( item => item.error )
	for ( const failure of failures )
		console.error( red( `${failure.input}: ${failure.error}` ) )

	if ( res === RES_TYPE.JSON ) {

		console.log( JSON.stringify( loaded.map( item => item.data ?? {
			input : item.input,
			error : item.error,
		} ) ) )

	}
	else if ( res === RES_TYPE.SIZE ) {

		for ( const item of loaded ) {

			if ( item.data ) console.log( `${item.data.id}: ${item.data.sizeKB}kb | ${item.data.sizeMB}mb` )

		}

	}
	else if ( res === RES_TYPE.MIN_INFO ) {

		console.table( loaded.map( item => {

			if ( !item.data ) return {
				Package : item.input,
				Error   : item.error,
			}
			return {
				'Package'  : item.data.id,
				'Size KB'  : parseFloat( item.data.sizeKB.toFixed( 2 ) ),
				'Size MB'  : parseFloat( item.data.sizeMB.toFixed( 2 ) ),
				'Packages' : item.data.packageNum,
			}

		} ) )

	}
	else if ( res === RES_TYPE.ALL ) {

		console.dir( loaded.map( item => item.data ?? {
			input : item.input,
			error : item.error,
		} ), { depth: Infinity } )

	}
	else {

		const rows = loaded.map( item => {

			if ( !item.data ) return {
				Package : item.input,
				Error   : item.error,
			}

			const main = getMainPackage( item.data )
			return {
				'Package'  : item.data.id,
				'Size KB'  : parseFloat( item.data.sizeKB.toFixed( 2 ) ),
				'Size MB'  : parseFloat( item.data.sizeMB.toFixed( 2 ) ),
				'Packages' : item.data.packageNum,
				'Module'   : main?.isESM ? 'ESM' : main?.isCommonJS ? 'CommonJS' : 'Unknown',
				'Types'    : main?.types ? 'Yes' : 'No',
				'License'  : main?.license || '—',
			}

		} )

		console.log( `\n${underline( bold( `Comparison (${loaded.length} packages)` ) )}\n` )
		console.table( rows )

	}

	if ( failures.length > 0 ) exit( 1 )

}

/**
 * Executes the CLI command based on the provided flags and options.
 *
 * Accepts a package specification through `-i, --input` or positional args.
 * Comma-separated inputs are compared side by side.
 */

export const run = async () => {

	const res        = ( getFlagValue( OPTIONS.RES.key ) || getFlagValue( OPTIONS.RES.alias, true ) ) as ResType | undefined
	const flagInput  = getFlagValue( OPTIONS.INPUT.key ) || getFlagValue( OPTIONS.INPUT.alias, true )
	const positional = getPositionalValues()
	const input      = flagInput || ( positional.length ? positional.join( ',' ) : undefined )

	const FLAGS = {
		HELP    : existsFlag( GLOBBAL_OPTIONS.HELP.key ) || existsFlag( GLOBBAL_OPTIONS.HELP.alias, true ),
		VERSION : existsFlag( GLOBBAL_OPTIONS.VERSION.key ) || existsFlag( GLOBBAL_OPTIONS.VERSION.alias, true ),
		INPUT   : input,
		TIME    : existsFlag( GLOBBAL_OPTIONS.TIME.key ),
		RES     : res && Object.values( RES_TYPE ).includes( res ) ? res : undefined,
	}

	if ( FLAGS.TIME ) console.time( 'Execution Time' )

	if ( FLAGS.HELP ) printHelp( name, description, documentationURL, version )
	else if ( FLAGS.VERSION ) console.log( version )
	else if ( FLAGS.INPUT ) {

		const inputs = parseInputs( FLAGS.INPUT )
		if ( !inputs.length ) {

			printHelp( name, description, documentationURL, version )
			return

		}

		try {

			if ( inputs.length > 1 ) {

				const loaded = await Promise.all( inputs.map( async inputValue => {

					try {

						const size = new Sizium( inputValue )
						const data = await size.get()
						return {
							input : inputValue,
							data,
						}

					}
					catch ( error ) {

						return {
							input : inputValue,
							error : formatError( error ),
						}

					}

				} ) )

				printComparison( loaded, FLAGS.RES )

			}
			else {

				const size = new Sizium( inputs[0] )
				const data = await size.get()
				printSingle( data, FLAGS.RES )

			}

		}
		catch ( e ) {

			console.error( red( formatError( e ) ) )
			exit( 1 )

		}

	}
	else printHelp( name, description, documentationURL, version )

	if ( FLAGS.TIME ) console.timeEnd( 'Execution Time' )

}

export {
	updater,
}
