/**
 * Test files.
 *
 * @description Test files.
 * @see https://playwright.dev/docs/api/class-test
 */

import {
	expect,
	test,
} from '@playwright/test'

test( 'Server is working', async ( { page } ) => {

	const pkgName  = 'chalk'
	const response = await page.request.get( '/size?input=' + pkgName )
	expect( response.ok() ).toBe( true )

	const responseData = await response.json()
	expect( responseData.id ).toBe( pkgName )

} )

test( 'Server rejects local paths and arbitrary URLs', async ( { page } ) => {

	const localPath = await page.request.get( '/size?input=' + encodeURIComponent( '../package.json' ) )
	expect( localPath.status() ).toBe( 400 )

	const url = await page.request.get( '/size?input=' + encodeURIComponent( 'https://example.com/package.json' ) )
	expect( url.status() ).toBe( 400 )

} )
