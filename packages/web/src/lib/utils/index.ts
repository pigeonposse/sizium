export const roundToTwoDecimals = ( num: number ) => {

	return Math.round( num * 100 ) / 100

}

export const decodeQueryParam = ( value: string ) => {

	if ( !value ) return ''

	try {

		return decodeURIComponent( value.replace( /\+/g, ' ' ) )

	}
	catch {

		return value

	}

}

export const formatNumber = ( value: number ) => {

	return new Intl.NumberFormat( 'en-US' ).format( value )

}

export const formatSize = ( bytes: number ) => {

	const mb = bytes / 1_000_000
	const kb = bytes / 1_000
	if ( mb >= 1 ) return `${roundToTwoDecimals( mb )} MB`
	return `${roundToTwoDecimals( kb )} KB`

}

export const parseQueryTokens = ( value: string ) => {

	const seen             = new Set<string>()
	const tokens: string[] = []

	for ( const token of value.split( ',' ).map( token => token.trim() ).filter( Boolean ) ) {

		if ( seen.has( token ) ) continue
		seen.add( token )
		tokens.push( token )

	}

	return tokens

}

export const normalizeQuery = ( value: string ) => parseQueryTokens( value ).join( ', ' )

export const downloadJsonFile = ( filename: string, data: unknown ) => {

	if ( typeof document === 'undefined' ) return

	const blob = new Blob( [ JSON.stringify( data, null, 2 ) ], { type: 'application/json' } )
	const url  = URL.createObjectURL( blob )
	const link = document.createElement( 'a' )

	link.href     = url
	link.download = filename
	link.rel      = 'noopener'
	document.body.appendChild( link )
	link.click()
	link.remove()
	setTimeout( () => URL.revokeObjectURL( url ), 1_000 )

}
