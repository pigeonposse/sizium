import { SiziumRegistry } from '@sizium/core'
import { App }            from 'backan'

const id             = 'size'
const route          = new App( )
const schemaResponse = route.validation.object( {} )

/**
 * Only npm package names (optionally with a version/range) are accepted.
 * This prevents local paths or arbitrary URLs from reaching the registry-only API.
 */
const PACKAGE_INPUT = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*(?:@[a-zA-Z0-9][a-zA-Z0-9._^~<>=*|\-+ ]{0,63})?$/

const isValidPackageInput = ( value: string ) => {

	return value.length > 0 && value.length <= 214 && PACKAGE_INPUT.test( value )

}

route.add(
	{
		method    : 'get',
		path      : '/',
		summary   : 'Get Package size data',
		request   : { query: route.validation.object( { input: route.validation.string().min( 1 ).max( 214 ).describe( 'npm package name, optionally with a version range' ) } ) },
		responses : {
			200 : route.response.responseJSONSuccess( schemaResponse ),
			400 : route.response.responseJSONError400,
			500 : route.response.responseJSONError500,
		},
		tags : [ id ],
	},
	async c => {

		try {

			const query = c.req.valid( 'query' )
			const input = query.input.trim()

			if ( !isValidPackageInput( input ) )
				return route.response.add400Error( c, {
					id      : 'INVALID-PACKAGE-INPUT',
					message : 'Input must be a valid npm package name, optionally followed by a version or range.',
					error   : {},
					help    : 'Examples: chalk, react@18, @sveltejs/kit@2',
				} )

			const size = new SiziumRegistry( input )
			const data = await size.get()

			return route.response.addSuccessResponse( c, data )

		}
		catch ( e ) {

			return route.response.add500Error( c, e )

		}

	},
)

export {
	id,
	route,
}
