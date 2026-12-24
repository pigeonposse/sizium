import {
	expect,
	test,
} from '@playwright/test'
import { Buffer } from 'node:buffer'
import {
	mkdtemp,
	mkdir,
	rm,
	writeFile,
} from 'node:fs/promises'
import { readFile } from 'node:fs/promises'
import { tmpdir }   from 'node:os'
import { join }     from 'node:path'

test( 'home page has expected h1', async ( { page } ) => {

	await page.goto( '/' )
	await expect( page.locator( 'h1' ) ).toBeVisible()
	await expect( page.locator( '.header--subtitle' ) ).toHaveCount( 2 )
	await expect( page.locator( '.header--subtitle--secondary' ) ).toContainText( 'browser or your terminal' )
	await expect( page.locator( '.cli-cta--toggle' ) ).toHaveAttribute( 'aria-expanded', 'true' )
	await expect( page.locator( '.cli-cta--toggle' ) ).toHaveText( '' )
	await expect( page.locator( '.cli-cta--tabs' ) ).toHaveCount( 1 )
	await expect( page.locator( '.cli-cta--tab' ) ).toHaveText( [
		'npm',
		'pnpm',
		'yarn',
		'bun',
		'Deno',
		'Homebrew',
	] )
	const tabsStyle = await page.locator( '.cli-cta--tabs' ).evaluate( el => ( {
		flexWrap  : getComputedStyle( el ).flexWrap,
		overflowX : getComputedStyle( el ).overflowX,
	} ) )
	expect( tabsStyle ).toEqual( {
		flexWrap  : 'nowrap',
		overflowX : 'auto',
	} )
	await page.locator( '.cli-cta--toggle' ).click()
	await expect( page.locator( '.cli-cta--toggle' ) ).toHaveAttribute( 'aria-expanded', 'false' )
	await expect( page.locator( '.cli-cta--tabs' ) ).toHaveCount( 0 )
	await expect( page.locator( '.search-hints' ) ).toContainText( 'Compare with' )
	await expect( page.locator( 'script[type="application/ld+json"]' ) ).toHaveCount( 1 )
	await expect( page.locator( '.header-action--donate' ) ).toBeVisible()
	await expect( page.locator( '.empty-state' ) ).toHaveCount( 0 )
	const popularIsAfterTerminal = await page.evaluate( () => {

		const terminal = document.querySelector( '.cli-cta' )
		const popular  = document.querySelector( '.popular-packages' )
		return Boolean( terminal && popular && terminal.compareDocumentPosition( popular ) & Node.DOCUMENT_POSITION_FOLLOWING )

	} )
	expect( popularIsAfterTerminal ).toBe( true )
	await expect( page.locator( '.popular-packages .chip' ) ).not.toHaveCount( 0 )

} )

test( 'search results refresh on page navigation', async ( { page } ) => {

	await page.goto( '/?s=chalk' )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'chalk', { timeout: 60_000 } )

	await page.goto( '/?s=react@18' )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'react', { timeout: 60_000 } )
	await expect( page.locator( '.pkg-title' ) ).toContainText( '18.' )

	await page.goBack()
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'chalk', { timeout: 60_000 } )

} )

test( 'compares multiple packages from comma-separated query', async ( { page } ) => {

	await page.goto( '/?s=chalk,react' )
	await expect( page.locator( '.compare-card' ) ).toHaveCount( 2, { timeout: 60_000 } )
	await expect( page.locator( '.compare' ) ).toContainText( 'chalk' )
	await expect( page.locator( '.compare' ) ).toContainText( 'react' )

} )

test( 'accepts npm package URLs', async ( { page } ) => {

	await page.goto( '/?s=' + encodeURIComponent( 'https://www.npmjs.com/package/@sizium/cli' ) )
	await expect( page.locator( '.pkg-title' ) ).toContainText( '@sizium/cli', { timeout: 60_000 } )

} )

test( 'loads a local package.json from the file picker', async ( { page } ) => {

	await page.goto( '/' )
	await page.locator( '.dropzone--input' ).first().setInputFiles( {
		name     : 'package.json',
		mimeType : 'application/json',
		buffer   : Buffer.from( JSON.stringify( {
			name    : 'local-demo-pkg',
			version : '1.0.0',
		} ) ),
	} )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'local-demo-pkg', { timeout: 60_000 } )
	await expect( page.locator( '.pkg-badges' ) ).toContainText( 'Local package.json' )
	await expect( page.locator( '.deps-empty' ) ).toContainText( 'No dependencies' )
	await expect( page ).toHaveURL( /\?s=local%3Alocal-demo-pkg/ )

} )

test( 'downloads JSON export of the search', async ( { page } ) => {

	await page.goto( '/?s=chalk' )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'chalk', { timeout: 60_000 } )

	const [ download ] = await Promise.all( [ page.waitForEvent( 'download' ), page.getByRole( 'button', { name: 'Download JSON' } ).click() ] )

	expect( download.suggestedFilename() ).toMatch( /^sizium-chalk-.*\.json$/ )
	const path = await download.path()
	expect( path ).toBeTruthy()

	const data = JSON.parse( await readFile( path as string, 'utf8' ) )
	expect( data.id ).toBe( 'chalk' )
	expect( Array.isArray( data.packages ) ).toBe( true )

} )

test( 'loads a local project folder with local-dir token and skips node_modules', async ( { page } ) => {

	const root       = await mkdtemp( join( tmpdir(), 'sizium-project-' ) )
	const projectDir = join( root, 'demo-folder' )
	await mkdir( join( projectDir, 'node_modules', 'skipped' ), { recursive: true } )
	await writeFile( join( projectDir, 'package.json' ), JSON.stringify( {
		name    : 'demo-folder-pkg',
		version : '1.0.0',
	} ) )
	await writeFile( join( projectDir, 'node_modules', 'skipped', 'package.json' ), JSON.stringify( {
		name    : 'skipped-dep',
		version : '1.0.0',
	} ) )

	try {

		await page.goto( '/' )
		await page.locator( '.dropzone--input' ).nth( 1 ).setInputFiles( projectDir )
		await expect( page.locator( '.pkg-title' ) ).toContainText( 'demo-folder-pkg', { timeout: 60_000 } )
		await expect( page.locator( '.pkg-badges' ) ).toContainText( 'Local project folder' )
		await expect( page ).toHaveURL( /\?s=local-dir%3Ademo-folder/ )

	}
	finally {

		await rm( root, {
			recursive : true,
			force     : true,
		} )

	}

} )

test( 'docs popup exposes project, CLI, and library tabs', async ( { page } ) => {

	await page.goto( '/' )
	await page.getByRole( 'button', { name: 'Documentation' } ).click()
	await expect( page.locator( 'dialog[open]' ) ).toBeVisible()
	await expect( page.locator( '.docs-tab' ) ).toHaveText( [
		'Project',
		'CLI / Bin',
		'Library',
		'Community',
	] )
	await expect( page.locator( '.docs-panel' ) ).toContainText( 'What is Sizium?' )
	await expect( page.locator( '.docs-panel' ) ).toContainText( 'Search, compare, and load local files' )
	await page.locator( '.docs-tab' ).nth( 1 ).click()
	await expect( page.locator( '.docs-panel' ) ).toContainText( 'Inspect from your terminal' )
	await expect( page.locator( '.docs-panel .tok-command' ).first() ).toHaveText( 'npx' )
	await expect( page.locator( '.docs-panel .docs-code--lang' ) ).toHaveText( 'bash' )
	await page.locator( '.docs-tab' ).nth( 2 ).click()
	await expect( page.locator( '.docs-panel' ) ).toContainText( 'Use Sizium in your code' )
	await expect( page.locator( '.docs-panel .docs-code--lang' ) ).toHaveText( [ 'bash', 'typescript' ] )
	await expect( page.locator( '.docs-panel .tok-keyword' ).first() ).toHaveText( 'import' )
	const codeColors = await page.locator( '.docs-code' ).last().evaluate( el => {

		const keyword = el.querySelector( '.tok-keyword' )
		const string  = el.querySelector( '.tok-string' )
		return {
			keyword : keyword ? getComputedStyle( keyword ).color : '',
			string  : string ? getComputedStyle( string ).color : '',
		}

	} )
	expect( codeColors.keyword ).not.toBe( '' )
	expect( codeColors.keyword ).not.toBe( codeColors.string )
	await page.locator( '.docs-tab' ).nth( 3 ).click()
	await expect( page.locator( '.docs-panel' ) ).toContainText( 'Project & community' )
	await expect( page.locator( '.docs-panel' ) ).toContainText( 'Project & links' )
	await expect( page.locator( '.docs-panel' ) ).toContainText( 'Author & contributors' )
	await expect( page.locator( '.docs-link-card[href="https://github.com/pigeonposse/sizium"]' ) ).toBeVisible()
	await expect( page.locator( '.docs-link-card[href="https://github.com/pigeonposse/sizium/issues"]' ) ).toBeVisible()
	await expect( page.locator( '.docs-link-card[href="https://github.com/pigeonposse/.github/blob/main/CONTRIBUTING.md"]' ) ).toBeVisible()
	await expect( page.locator( '.docs-team--item' ).first() ).toContainText( 'Angelo' )
	await expect( page.locator( '.docs-team--item' ).first() ).toContainText( 'angelo@pigeonposse.com' )
	await expect( page.locator( '.docs-team--item' ).nth( 1 ) ).toContainText( 'PigeonPosse' )
	await page.locator( 'dialog[open] .modal--close' ).click()
	await expect( page.locator( 'dialog[open]' ) ).toHaveCount( 0 )

} )

test( 'settings popup switches theme and language and persists them', async ( { page } ) => {

	await page.goto( '/' )
	await page.locator( '.header-action--settings' ).click()
	await page.locator( '.settings-option' )
		.filter( { has: page.locator( 'input[value="light"]' ) } )
		.click()
	await expect( page.locator( 'html' ) ).toHaveAttribute( 'data-theme', 'light' )
	await page.locator( '.settings-option' )
		.filter( { has: page.locator( 'input[value="es"]' ) } )
		.click()
	await expect( page.locator( 'html' ) ).toHaveAttribute( 'lang', 'es' )
	await expect( page.locator( '.header--eyebrow' ) ).toHaveText( /inspector de paquetes npm/i )
	await page.locator( 'dialog[open] .modal--close' ).click()

	await page.reload( { waitUntil: 'networkidle' } )
	await expect( page.locator( 'html' ) ).toHaveAttribute( 'data-theme', 'light' )
	await expect( page.locator( 'html' ) ).toHaveAttribute( 'lang', 'es' )

} )

test( 'terminal callout uses the searched package and exposes manager tabs', async ( { page } ) => {

	await page.goto( '/?s=vite' )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'vite', { timeout: 60_000 } )
	await expect( page.locator( '.cli-cta--toggle' ) ).toHaveAttribute( 'aria-expanded', 'false' )
	await page.locator( '.cli-cta--toggle' ).click()
	await expect( page.locator( '.cli-cta--toggle' ) ).toHaveAttribute( 'aria-expanded', 'true' )
	await expect( page.locator( '.cli-cta--panel' ) ).toContainText( 'npx sizium -i vite' )
	await expect( page.locator( '.cli-cta--panel' ) ).toContainText( 'npx sizium vite,sizium' )
	await page.locator( '#cli-tab-npm' ).focus()
	await page.keyboard.press( 'ArrowRight' )
	await expect( page.locator( '.cli-cta--tab[aria-selected="true"]' ) ).toHaveText( 'pnpm' )
	await expect( page.locator( '.cli-cta--panel' ) ).toContainText( 'pnpm dlx sizium -i vite' )
	await page.locator( '.cli-cta--tab' ).filter( { hasText: 'Homebrew' } ).click()
	await expect( page.locator( '.cli-cta--panel' ) ).toContainText( 'brew install pigeonposse/sizium/sizium' )
	await expect( page.locator( '.cli-cta--panel' ) ).toContainText( 'sizium -i vite' )

} )

test( 'dependency popover is keyboard accessible and downloads package JSON', async ( { page } ) => {

	await page.goto( '/?s=vite' )
	await expect( page.locator( '.dep-card' ).first() ).toBeVisible( { timeout: 60_000 } )

	const popover = page.locator( '.dep-card .popover.info' ).nth( 1 )
	await popover.locator( '.title' ).click()
	await expect( popover ).toHaveClass( /popover--open/ )
	await expect.poll( () => page.locator( '.dep-card .popover--open .popover--content' ).evaluate( el => {

		const box    = el.getBoundingClientRect()
		const finder = document.querySelector( '.finder--results' )?.getBoundingClientRect()
		const style  = getComputedStyle( el )
		if ( !finder ) return false
		return style.visibility === 'visible'
			&& Number( style.opacity ) > 0.9
			&& box.left >= finder.left - 1
			&& box.right <= finder.right + 1
			&& box.top >= 0
			&& box.bottom <= window.innerHeight
			&& box.width > 100

	} ) ).toBe( true )
	await popover.focus()
	await page.keyboard.press( 'Tab' )
	await expect( popover ).toHaveClass( /popover--open/ )
	await expect( page.locator( '.dep-card .popover.info' ).nth( 1 ) ).toContainText( 'Dependencies' )
	await page.keyboard.press( 'Escape' )
	await expect( popover ).not.toHaveClass( /popover--open/ )

	const dependency   = page.locator( '.dep-card' ).nth( 1 )
	const [ download ] = await Promise.all( [ page.waitForEvent( 'download' ), dependency.locator( '.download-button' ).click() ] )
	expect( download.suggestedFilename() ).toMatch( /^sizium-.+-\d+\.\d+\.\d+\.json$/ )
	const path = await download.path()
	const data = JSON.parse( await readFile( path as string, 'utf8' ) )
	expect( data.package.name ).toBeTruthy()

} )

test( 'adds multiple local files and asks before overwriting duplicates', async ( { page } ) => {

	const packageFile = ( description: string ) => ( {
		name     : 'package.json',
		mimeType : 'application/json',
		buffer   : Buffer.from( JSON.stringify( {
			name    : 'local-conflict-pkg',
			version : '1.0.0',
			description,
		} ) ),
	} )

	await page.goto( '/' )
	await page.locator( '.dropzone--input' ).first().setInputFiles( packageFile( 'First description' ) )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'local-conflict-pkg', { timeout: 60_000 } )
	await expect( page.locator( '.pkg-description' ) ).toContainText( 'First description' )

	await page.locator( '.dropzone--input' ).first().setInputFiles( packageFile( 'Second description' ) )
	await expect( page.locator( 'dialog[open]' ) ).toBeVisible()
	await expect( page.locator( 'dialog[open]' ) ).toContainText( 'Local package already loaded' )
	await page.getByRole( 'button', { name: 'Keep existing' } ).click()
	await expect( page.locator( 'dialog[open]' ) ).toHaveCount( 0 )
	await expect( page.locator( '.pkg-description' ) ).toContainText( 'First description' )

	await page.locator( '.dropzone--input' ).first().setInputFiles( packageFile( 'Third description' ) )
	await expect( page.locator( 'dialog[open]' ) ).toBeVisible()
	await page.getByRole( 'button', { name: 'Overwrite' } ).click()
	await expect( page.locator( '.pkg-description' ) ).toContainText( 'Third description' )

	await page.locator( '.dropzone--input' ).first().setInputFiles( {
		name     : 'package.json',
		mimeType : 'application/json',
		buffer   : Buffer.from( JSON.stringify( {
			name        : 'second-local-pkg',
			version     : '1.0.0',
			description : 'Second local package',
		} ) ),
	} )
	await expect( page.locator( '.compare-card' ) ).toHaveCount( 2, { timeout: 60_000 } )
	await expect( page.locator( '.compare' ) ).toContainText( 'local-conflict-pkg' )
	await expect( page.locator( '.compare' ) ).toContainText( 'second-local-pkg' )
	await expect( page.locator( 'input#s' ) ).toHaveValue( /local-conflict-pkg.*second-local-pkg|second-local-pkg.*local-conflict-pkg/ )

} )

test( 'splits search and package results into two desktop columns', async ( { page } ) => {

	await page.setViewportSize( {
		width  : 1280,
		height : 900,
	} )
	await page.goto( '/?s=vite' )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'vite', { timeout: 60_000 } )
	await expect( page.locator( '.dep-card' ).first() ).toBeVisible( { timeout: 60_000 } )
	await expect( page.locator( '.page-layout' ) ).toHaveClass( /page-layout--split/ )
	await expect( page.locator( '.page-left .header' ) ).toBeVisible()
	await expect( page.locator( '.page-left .cli-cta' ) ).toBeVisible()
	await expect( page.locator( '.page-left .finder' ) ).toBeVisible()
	await expect( page.locator( '.page-right .pkg-title' ) ).toContainText( 'vite' )
	const columns = await page.locator( '.page-layout' ).evaluate( el => getComputedStyle( el ).gridTemplateColumns.split( ' ' ).filter( Boolean ).length )
	expect( columns ).toBe( 2 )
	const panels = await page.locator( '.page-layout' ).evaluate( el => {

		const left    = el.querySelector( '.page-left' )
		const right   = el.querySelector( '.page-right' )
		const summary = el.querySelector( '.page-right .result .container-pkg' )
		if ( !left || !right || !summary ) return undefined
		const leftStyle  = getComputedStyle( left )
		const rightStyle = getComputedStyle( right )
		const leftBox    = left.getBoundingClientRect()
		const rightBox   = right.getBoundingClientRect()
		return {
			leftOverflow     : leftStyle.overflowY,
			leftBorder       : leftStyle.borderTopWidth,
			leftBackground   : leftStyle.backgroundColor,
			rightOverflow    : rightStyle.overflowY,
			rightRadiusLeft  : rightStyle.borderTopLeftRadius,
			rightRadiusRight : rightStyle.borderTopRightRadius,
			rightRightEdge   : Math.round( rightBox.right ),
			rightHeight      : Math.round( rightBox.height ),
			summaryPos       : getComputedStyle( summary ).position,
			viewportWidth    : window.innerWidth,
			viewportHeight   : window.innerHeight,
			leftBoxWidth     : Math.round( leftBox.width ),
		}

	} )
	expect( panels ).toMatchObject( {
		leftOverflow     : 'auto',
		leftBorder       : '0px',
		leftBackground   : 'rgba(0, 0, 0, 0)',
		rightOverflow    : 'auto',
		rightRadiusRight : '0px',
		summaryPos       : 'static',
		viewportWidth    : panels?.rightRightEdge,
		viewportHeight   : panels?.rightHeight,
	} )
	expect( panels?.rightRadiusLeft ).not.toBe( '0px' )
	await expect( page.locator( '.mobile-sheet-bar' ) ).toBeHidden()
	await expect( page.locator( '.desktop-panel-close' ) ).toBeVisible()
	const closePosition = await page.evaluate( () => {

		const panel = document.querySelector( '.page-right' )?.getBoundingClientRect()
		const close = document.querySelector( '.desktop-panel-close' )?.getBoundingClientRect()
		if ( !panel || !close ) return undefined
		return {
			rightOfClose : Math.round( close.right ),
			leftOfPanel  : Math.round( panel.left ),
			topOfClose   : Math.round( close.top ),
		}

	} )
	expect( closePosition ).toBeDefined()
	expect( ( closePosition?.rightOfClose ?? 0 ) ).toBeLessThanOrEqual( closePosition?.leftOfPanel ?? 0 )
	expect( closePosition?.topOfClose ?? 999 ).toBeLessThan( 40 )

	await page.locator( '.page-right' ).evaluate( el => {

		el.scrollTop = 520

	} )
	await expect( page.locator( '.pkg-compact' ) ).toBeVisible()
	const compactState = await page.locator( '.page-right' ).evaluate( el => {

		const compact = el.querySelector( '.result-sticky .pkg-compact' )
		const summary = el.querySelector( '.result .container-pkg' )
		const panel   = el
		const pkgBox  = summary?.getBoundingClientRect()
		const sticky  = el.querySelector( '.result-sticky' )
		return {
			width              : compact ? Math.round( compact.getBoundingClientRect().width ) : 0,
			height             : compact ? Math.round( compact.getBoundingClientRect().height ) : 0,
			overviewOffscreen  : pkgBox ? pkgBox.bottom <= 21 : false,
			stickyPos          : sticky ? getComputedStyle( sticky ).position : '',
			overviewHeight     : summary?.getBoundingClientRect().height ?? 0,
			compact            : Boolean( compact ),
			noHorizontalScroll : panel.scrollWidth <= panel.clientWidth,
		}

	} )
	expect( compactState ).toMatchObject( {
		compact            : true,
		overviewOffscreen  : true,
		stickyPos          : 'sticky',
		noHorizontalScroll : true,
	} )
	expect( compactState.width ).toBeLessThan( 700 )
	expect( compactState.height ).toBeLessThanOrEqual( 50 )
	expect( compactState.overviewHeight ).toBeGreaterThan( 150 )

	const stickyTrigger = await page.locator( '.page-right' ).evaluate( async el => {

		const compact  = el.querySelector( '.result-sticky .pkg-compact' )
		const overview = el.querySelector( '.result .container-pkg' )
		if ( !compact || !overview ) return undefined
		const measure = async ( top: number ) => {

			el.scrollTop = top
			await new Promise( resolve => setTimeout( resolve, 120 ) )
			return {
				top      : Math.round( el.scrollTop ),
				scrolled : el.classList.contains( 'page-right--scrolled' ),
				compact  : getComputedStyle( compact ).visibility,
				height   : el.scrollHeight,
				overview : Math.round( overview.getBoundingClientRect().bottom ),
			}

		}
		return {
			initial   : await measure( 0 ),
			early     : await measure( 60 ),
			afterPass : await measure( 520 ),
		}

	} )
	expect( stickyTrigger?.initial ).toMatchObject( {
		scrolled : false,
		compact  : 'hidden',
	} )
	expect( stickyTrigger?.early ).toMatchObject( {
		scrolled : false,
		compact  : 'hidden',
	} )
	expect( stickyTrigger?.early.overview ).toBeGreaterThan( 100 )
	expect( stickyTrigger?.afterPass ).toMatchObject( {
		scrolled : true,
		compact  : 'visible',
	} )
	expect( stickyTrigger?.afterPass.height ).toBe( stickyTrigger?.initial.height )
	expect( stickyTrigger?.afterPass.height ).toBe( stickyTrigger?.early.height )
	await expect( page.locator( '.pkg-compact .badge' ) ).toHaveCount( 0 )
	const compactTitleSize = await page.locator( '.pkg-compact--identity a' ).evaluate( el => parseFloat( getComputedStyle( el ).fontSize ) )
	expect( compactTitleSize ).toBeGreaterThanOrEqual( 15 )
	const infoBox = await page.locator( '.pkg-compact--info-btn' ).boundingBox()
	await page.mouse.move(
		( infoBox?.x ?? 0 ) + ( infoBox?.width ?? 0 ) / 2,
		( infoBox?.y ?? 0 ) + ( infoBox?.height ?? 0 ) / 2,
	)
	await expect.poll( () => page.evaluate( () => {

		const panel   = document.querySelector( '.page-right' )
		const content = document.querySelector( '.pkg-compact--info .popover--content' )
		if ( !panel || !content ) return undefined
		const style    = getComputedStyle( content )
		const panelBox = panel.getBoundingClientRect()
		const box      = content.getBoundingClientRect()
		return {
			visibility : `${style.visibility}:${Number( style.opacity )}`,
			inside     : box.width > 100
				&& box.left >= panelBox.left - 1
				&& box.right <= panelBox.right + 1
				&& box.top >= panelBox.top - 1
				&& box.bottom <= panelBox.bottom + 1,
		}

	} ) ).toEqual( {
		visibility : 'visible:1',
		inside     : true,
	} )
	await page.mouse.move( 10, 10 )

	await page.locator( '.page-right' ).evaluate( el => {

		el.scrollTop = el.scrollHeight

	} )
	await expect( page.locator( '.result .deps--header' ) ).toBeVisible()
	const stickyFilters = await page.evaluate( () => {

		const summary = document.querySelector( '.result-sticky .pkg-compact' )
		const filters = document.querySelector( '.result .deps--header' )
		if ( !summary || !filters ) return undefined
		return {
			position      : getComputedStyle( filters ).position,
			filtersTop    : Math.round( filters.getBoundingClientRect().top ),
			summaryBottom : Math.round( summary.getBoundingClientRect().bottom ),
			headerHeight  : Math.round( filters.getBoundingClientRect().height ),
		}

	} )
	expect( stickyFilters?.position ).toBe( 'sticky' )
	expect( stickyFilters?.filtersTop ).toBeGreaterThanOrEqual( ( stickyFilters?.summaryBottom ?? 0 ) - 1 )
	expect( stickyFilters?.filtersTop ).toBeLessThan( ( stickyFilters?.summaryBottom ?? 0 ) + 35 )
	expect( stickyFilters?.headerHeight ).toBeLessThanOrEqual( 50 )

} )

test( 'left content width adapts to the available desktop column width', async ( { page } ) => {

	await page.setViewportSize( {
		width  : 1440,
		height : 900,
	} )
	await page.goto( '/' )
	await page.locator( '.dropzone--input' ).first().setInputFiles( {
		name     : 'package.json',
		mimeType : 'application/json',
		buffer   : Buffer.from( JSON.stringify( {
			name    : 'responsive-left-pkg',
			version : '1.0.0',
		} ) ),
	} )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'responsive-left-pkg', { timeout: 60_000 } )
	await expect( page.locator( '.page-layout' ) ).toHaveClass( /page-layout--split/ )
	const finder       = page.locator( '.page-left .finder' )
	const initialWidth = await finder.evaluate( el => el.getBoundingClientRect().width )
	expect( initialWidth ).toBeGreaterThan( 500 )
	expect( initialWidth ).toBeLessThan( 620 )

	const resizePanel = async ( deltaX: number ) => {

		const box = await page.locator( '.desktop-panel-resizer' ).boundingBox()
		if ( !box ) return
		const x = box.x + box.width / 2
		const y = box.y + box.height / 2
		await page.mouse.move( x, y )
		await page.mouse.down()
		await page.mouse.move( x + deltaX, y, { steps: 6 } )
		await page.mouse.up()

	}

	await resizePanel( 180 )
	await expect.poll( () => finder.evaluate( el => el.getBoundingClientRect().width ) ).toBeGreaterThan( initialWidth + 50 )
	const widerLeftWidth = await finder.evaluate( el => el.getBoundingClientRect().width )
	expect( widerLeftWidth ).toBeLessThanOrEqual( 682 )

	await resizePanel( -600 )
	await expect.poll( () => finder.evaluate( el => el.getBoundingClientRect().width ) ).toBeLessThan( initialWidth )
	const narrowerLeftWidth = await finder.evaluate( el => el.getBoundingClientRect().width )
	expect( narrowerLeftWidth ).toBeGreaterThan( 250 )

} )

test( 'comparison shows dependency tabs and pivots between packages', async ( { page } ) => {

	await page.goto( '/?s=vite,react' )
	await expect( page.locator( '.compare-card' ) ).toHaveCount( 2, { timeout: 60_000 } )
	await expect( page.locator( '.compare-totals' ) ).toContainText( 'Total weight' )
	await expect( page.locator( '.compare-total--primary strong' ) ).toContainText( 'MB' )
	await expect( page.locator( '.compare-total' ).nth( 1 ).locator( 'strong' ) ).toHaveText( '14' )
	const gridColumns = () => page.locator( '.compare-card' ).evaluateAll( cards => {

		const firstTop = ( cards[0] as HTMLElement | undefined )?.offsetTop ?? 0
		return cards.filter( card => Math.abs( ( card as HTMLElement ).offsetTop - firstTop ) < 2 ).length

	} )
	const compareGrid = await page.locator( '.compare-grid' ).evaluate( el => ( { style: el.getAttribute( 'style' ) ?? '' } ) )
	expect( compareGrid.style ).toBe( '' )
	await expect.poll( gridColumns ).toBe( 2 )
	const resizerBox = await page.locator( '.desktop-panel-resizer' ).boundingBox()
	expect( resizerBox ).toBeTruthy()
	const dragResizer = async ( deltaX: number ) => {

		const box = await page.locator( '.desktop-panel-resizer' ).boundingBox()
		if ( !box ) return
		const x = box.x + box.width / 2
		const y = box.y + box.height / 2
		await page.mouse.move( x, y )
		await page.mouse.down()
		await page.mouse.move( x + deltaX, y, { steps: 6 } )
		await page.mouse.up()

	}
	await dragResizer( 900 )
	await expect.poll( gridColumns ).toBe( 1 )
	await dragResizer( -600 )
	await expect.poll( gridColumns ).toBe( 2 )
	await expect( page.locator( '.compare-deps--tabs' ) ).toBeVisible()
	await expect( page.locator( '.compare-tab' ) ).toHaveCount( 2 )
	await expect( page.locator( '.compare-tab[aria-selected="true"]' ) ).toContainText( 'vite' )
	await expect( page.locator( '.compare-deps--panel' ) ).toContainText( 'vite' )
	await expect( page.locator( '.compare-deps--panel .dep-card' ) ).not.toHaveCount( 0 )

	await page.locator( '.compare-card' ).nth( 1 ).click()
	await expect( page.locator( '.compare-tab[aria-selected="true"]' ) ).toContainText( 'react' )
	await expect( page.locator( '.compare-deps--panel' ) ).toContainText( 'react' )
	await expect( page.locator( '.compare-card' ).nth( 1 ) ).toHaveClass( /compare-card--selected/ )
	await page.locator( '.compare-card' ).nth( 1 ).hover()
	const selectedHover    = await page.locator( '.compare-card--selected' ).evaluate( el => ( {
		animation : getComputedStyle( el ).animationName,
		shadow    : getComputedStyle( el ).boxShadow,
		border    : getComputedStyle( el ).borderTopColor,
	} ) )
	const unselectedBorder = await page.locator( '.compare-card' ).nth( 0 ).evaluate( el => getComputedStyle( el ).borderTopColor )
	expect( selectedHover.animation ).toContain( 'compare-card-select' )
	expect( selectedHover.shadow ).not.toBe( 'none' )
	expect( selectedHover.border ).not.toBe( unselectedBorder )
	await page.mouse.move( 10, 10 )
	await page.locator( '.compare-card--select' ).nth( 0 ).focus()
	await page.keyboard.press( 'Enter' )
	await expect( page.locator( '.compare-tab[aria-selected="true"]' ) ).toContainText( 'vite' )
	await expect( page.locator( '.compare-card' ).nth( 0 ) ).toHaveClass( /compare-card--selected/ )
	await expect( page.locator( '.compare-card' ).nth( 0 ) ).not.toHaveAttribute( 'role', 'button' )
	await expect( page.locator( '.compare-card--select' ).nth( 0 ) ).toHaveAttribute( 'aria-pressed', 'true' )

	await page.locator( '.compare-tab' ).nth( 1 ).click()
	await expect( page.locator( '.compare-tab[aria-selected="true"]' ) ).toContainText( 'react' )
	await expect( page.locator( '.compare-deps--panel' ) ).toContainText( 'react' )
	await expect( page.locator( '.compare-deps--panel .dep-card' ) ).not.toHaveCount( 0 )

	await page.locator( '.compare-tab' ).nth( 0 ).focus()
	await page.keyboard.press( 'ArrowRight' )
	await expect( page.locator( '.compare-tab[aria-selected="true"]' ) ).toContainText( 'react' )
	await page.locator( '.compare-tab' ).nth( 0 ).click()

	await page.locator( '.page-right' ).evaluate( el => {

		el.scrollTop = 520

	} )
	await expect( page.locator( '.compare-compact' ) ).toBeVisible()
	await expect( page.locator( '.compare-deps--tabs' ) ).toBeHidden()
	const stickyState = await page.locator( '.page-right' ).evaluate( el => {

		const sticky  = el.querySelector( '.compare-sticky' )
		const compact = el.querySelector( '.compare-compact' )
		const bar     = el.querySelector( '.compare-deps--bar' )
		return {
			stickyPos          : sticky ? getComputedStyle( sticky ).position : '',
			stickyTop          : compact ? Math.round( compact.getBoundingClientRect().top ) : -1,
			stickyHeight       : compact ? Math.round( compact.getBoundingClientRect().height ) : 0,
			compactVisible     : compact ? getComputedStyle( compact ).visibility : '',
			tabsBarDisplay     : bar ? getComputedStyle( bar ).display : '',
			noHorizontalScroll : el.scrollWidth <= el.clientWidth,
		}

	} )
	expect( stickyState ).toMatchObject( {
		stickyPos          : 'sticky',
		compactVisible     : 'visible',
		tabsBarDisplay     : 'none',
		noHorizontalScroll : true,
	} )
	expect( stickyState.stickyTop ).toBeGreaterThanOrEqual( 0 )
	expect( stickyState.stickyHeight ).toBeLessThanOrEqual( 50 )

	await page.locator( '.page-right' ).evaluate( el => {

		el.scrollTop = el.scrollHeight

	} )
	await expect( page.locator( '.compare-deps--panel-head' ) ).toBeVisible()
	const stickyCompareFilters = await page.evaluate( () => {

		const sticky  = document.querySelector( '.compare-sticky .compare-compact' )
		const filters = document.querySelector( '.compare-deps--panel-head' )
		if ( !sticky || !filters ) return undefined
		return {
			position     : getComputedStyle( filters ).position,
			filtersTop   : Math.round( filters.getBoundingClientRect().top ),
			stickyBottom : Math.round( sticky.getBoundingClientRect().bottom ),
			headerHeight : Math.round( filters.getBoundingClientRect().height ),
		}

	} )
	expect( stickyCompareFilters?.position ).toBe( 'sticky' )
	expect( stickyCompareFilters?.filtersTop ).toBeGreaterThanOrEqual( ( stickyCompareFilters?.stickyBottom ?? 0 ) - 1 )
	expect( stickyCompareFilters?.filtersTop ).toBeLessThan( ( stickyCompareFilters?.stickyBottom ?? 0 ) + 35 )
	expect( stickyCompareFilters?.headerHeight ).toBeLessThanOrEqual( 50 )

	await expect( page.locator( '.compare-card--remove' ) ).toHaveCount( 2 )
	await page.locator( '.compare-compact--remove button' ).first().click()
	await expect( page.locator( '.compare-card' ) ).toHaveCount( 0 )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'react', { timeout: 60_000 } )
	await expect( page.locator( 'input#s' ) ).toHaveValue( 'react' )

} )

test( 'centers the empty dependencies message in the available desktop space', async ( { page } ) => {

	await page.setViewportSize( {
		width  : 1280,
		height : 900,
	} )
	await page.goto( '/' )
	await page.locator( '.dropzone--input' ).first().setInputFiles( {
		name     : 'package.json',
		mimeType : 'application/json',
		buffer   : Buffer.from( JSON.stringify( {
			name    : 'empty-deps-pkg',
			version : '1.0.0',
		} ) ),
	} )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'empty-deps-pkg', { timeout: 60_000 } )
	await expect( page.locator( '.deps-empty' ) ).toContainText( 'No dependencies' )
	const centered = await page.locator( '.deps-empty' ).evaluate( el => {

		const text   = el.querySelector( 'strong' )
		const right  = document.querySelector( '.page-right' )
		const result = el.closest( '.result' )
		if ( !text || !right || !result ) return undefined
		const box       = el.getBoundingClientRect()
		const textBox   = text.getBoundingClientRect()
		const resultBox = result.getBoundingClientRect()
		const style     = getComputedStyle( el )
		return {
			flexGrow     : style.flexGrow,
			height       : Math.round( box.height ),
			alignItems   : style.alignItems,
			justifyItems : style.justifyContent,
			textOffsetY  : Math.round( Math.abs( ( textBox.top + textBox.height / 2 ) - ( box.top + box.height / 2 ) ) ),
			resultHeight : Math.round( resultBox.height ),
		}

	} )
	expect( centered ).toMatchObject( {
		flexGrow     : '1',
		alignItems   : 'center',
		justifyItems : 'center',
	} )
	expect( centered?.height ).toBeGreaterThan( 400 )
	expect( centered?.textOffsetY ).toBeLessThanOrEqual( 24 )
	expect( centered?.resultHeight ).toBeGreaterThan( 600 )

} )

test( 'saves every normal and comparison search in the URL history', async ( { page } ) => {

	await page.goto( '/' )
	await page.locator( 'input#s' ).fill( 'vite' )
	await expect( page ).toHaveURL( /\?s=vite$/, { timeout: 60_000 } )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'vite', { timeout: 60_000 } )

	await page.locator( 'input#s' ).fill( 'vite, react' )
	await expect( page ).toHaveURL( /\?s=vite%2C\+react$/, { timeout: 60_000 } )
	await expect( page.locator( '.compare-card' ) ).toHaveCount( 2, { timeout: 60_000 } )

	await page.goBack()
	await expect( page ).toHaveURL( /\?s=vite$/, { timeout: 60_000 } )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'vite', { timeout: 60_000 } )

	await page.goForward()
	await expect( page ).toHaveURL( /\?s=vite%2C\+react$/, { timeout: 60_000 } )
	await expect( page.locator( '.compare-card' ) ).toHaveCount( 2, { timeout: 60_000 } )

} )

test( 'mobile results appear as a full-width bottom sheet and can be dismissed', async ( { page } ) => {

	await page.setViewportSize( {
		width  : 390,
		height : 844,
	} )
	await page.goto( '/?s=vite' )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'vite', { timeout: 60_000 } )
	await expect( page.locator( '.mobile-sheet-close' ) ).toHaveCount( 0 )
	const mobileChrome = await page.evaluate( () => {

		const bar    = document.querySelector( '.mobile-sheet-bar' )
		const handle = document.querySelector( '.mobile-sheet-handle' )
		if ( !bar || !handle ) return undefined
		const barBox    = bar.getBoundingClientRect()
		const handleBox = handle.getBoundingClientRect()
		const barStyle  = getComputedStyle( bar )
		return {
			barPosition : barStyle.position,
			barBlur     : barStyle.backdropFilter,
			barBorder   : barStyle.borderBottomWidth,
			handleAlign : Math.round( Math.abs( ( barBox.left + barBox.width / 2 ) - ( handleBox.left + handleBox.width / 2 ) ) ),
		}

	} )
	expect( mobileChrome ).toMatchObject( {
		barPosition : 'sticky',
		barBorder   : '1px',
		handleAlign : 0,
	} )
	expect( mobileChrome?.barBlur ).toContain( 'blur' )
	const sheet = await page.locator( '.page-right' ).evaluate( el => {

		const rect  = el.getBoundingClientRect()
		const style = getComputedStyle( el )
		return {
			position       : style.position,
			left           : Math.round( rect.left ),
			right          : Math.round( rect.right ),
			bottom         : Math.round( rect.bottom ),
			width          : Math.round( rect.width ),
			height         : Math.round( rect.height ),
			topRadius      : style.borderTopLeftRadius,
			bottomRadius   : style.borderBottomLeftRadius,
			viewportWidth  : window.innerWidth,
			viewportHeight : window.innerHeight,
		}

	} )
	expect( sheet ).toMatchObject( {
		position       : 'fixed',
		left           : 0,
		right          : 390,
		bottom         : 844,
		width          : 390,
		viewportWidth  : 390,
		viewportHeight : 844,
	} )
	expect( sheet.topRadius ).not.toBe( '0px' )
	expect( sheet.bottomRadius ).toBe( '0px' )
	expect( sheet.height ).toBeGreaterThan( 700 )

	await page.locator( '.page-right' ).evaluate( el => {

		el.scrollTop = 600

	} )
	await expect( page.locator( '.pkg-compact' ) ).toBeVisible()
	await expect( page.locator( '.result .deps--header' ) ).toBeVisible()
	const mobileSingleSticky = await page.evaluate( () => {

		const bar     = document.querySelector( '.mobile-sheet-bar' )?.getBoundingClientRect()
		const summary = document.querySelector( '.result .container-pkg' )
		const compact = document.querySelector( '.result-sticky .pkg-compact' )
		const sticky  = document.querySelector( '.result-sticky' )
		const filters = document.querySelector( '.result .deps--header' )
		const panel   = document.querySelector( '.page-right' )
		if ( !bar || !summary || !compact || !sticky || !filters || !panel ) return undefined
		const summaryBox = summary.getBoundingClientRect()
		const compactBox = compact.getBoundingClientRect()
		const filtersBox = filters.getBoundingClientRect()
		return {
			summaryPosition : getComputedStyle( summary ).position,
			stickyPosition  : getComputedStyle( sticky ).position,
			filtersPosition : getComputedStyle( filters ).position,
			compactTop      : Math.round( compactBox.top ),
			barBottom       : Math.round( bar.bottom ),
			compactHeight   : Math.round( compactBox.height ),
			filtersTop      : Math.round( filtersBox.top ),
			compactBottom   : Math.round( compactBox.bottom ),
			filtersHeight   : Math.round( filtersBox.height ),
			overviewHidden  : summaryBox.bottom <= bar.bottom,
			scrolled        : panel.classList.contains( 'page-right--scrolled' ),
			noHorizontal    : panel.scrollWidth <= panel.clientWidth,
		}

	} )
	expect( mobileSingleSticky ).toMatchObject( {
		summaryPosition : 'static',
		stickyPosition  : 'sticky',
		filtersPosition : 'sticky',
		overviewHidden  : true,
		scrolled        : true,
		noHorizontal    : true,
	} )
	expect( mobileSingleSticky?.compactTop ?? 0 ).toBeGreaterThanOrEqual( ( mobileSingleSticky?.barBottom ?? 0 ) + 1 )
	expect( mobileSingleSticky?.compactHeight ?? 999 ).toBeLessThanOrEqual( 50 )
	expect( mobileSingleSticky?.filtersTop ?? 0 ).toBeGreaterThanOrEqual( ( mobileSingleSticky?.compactBottom ?? 0 ) - 1 )
	expect( mobileSingleSticky?.filtersTop ?? 999 ).toBeLessThanOrEqual( ( mobileSingleSticky?.compactBottom ?? 0 ) + 40 )
	expect( mobileSingleSticky?.filtersHeight ?? 999 ).toBeLessThanOrEqual( 70 )
	const mobileSingleWidths = await page.evaluate( () => {

		const finder  = document.querySelector( '.finder--results' )?.getBoundingClientRect()
		const summary = document.querySelector( '.result-sticky .pkg-compact' )?.getBoundingClientRect()
		const filters = document.querySelector( '.result .deps--header' )?.getBoundingClientRect()
		if ( !finder || !summary || !filters ) return undefined
		return {
			finderWidth  : Math.round( finder.width ),
			summaryWidth : Math.round( summary.width ),
			filtersWidth : Math.round( filters.width ),
			summaryLeft  : Math.round( summary.left ),
			filtersLeft  : Math.round( filters.left ),
		}

	} )
	expect( mobileSingleWidths?.summaryWidth ).toBe( mobileSingleWidths?.finderWidth )
	expect( mobileSingleWidths?.filtersWidth ).toBe( mobileSingleWidths?.finderWidth )
	expect( mobileSingleWidths?.summaryLeft ).toBe( mobileSingleWidths?.filtersLeft )
	await page.locator( '.page-right' ).evaluate( el => {

		el.scrollTop = 0

	} )

	const dragSheet = async ( deltaY: number ) => {

		const bar = await page.locator( '.mobile-sheet-bar' ).boundingBox()
		if ( !bar ) return 0
		const x = bar.x + bar.width / 2
		const y = bar.y + bar.height / 2
		await page.mouse.move( x, y )
		await page.mouse.down()
		await page.mouse.move( x, y + deltaY, { steps: 6 } )
		await page.mouse.up()
		return await page.locator( '.page-right' ).evaluate( el => Math.round( el.getBoundingClientRect().height ) )

	}
	const minHeight = await dragSheet( 900 )
	const maxHeight = await dragSheet( -500 )
	expect( minHeight ).toBeGreaterThanOrEqual( 292 )
	expect( minHeight ).toBeLessThanOrEqual( 300 )
	expect( maxHeight ).toBeGreaterThan( 770 )
	expect( maxHeight ).toBeLessThanOrEqual( 780 )

	await page.locator( '.mobile-sheet-backdrop' ).click( {
		position : {
			x : 10,
			y : 10,
		},
	} )
	await expect( page.locator( '.page-right' ) ).toHaveClass( /page-right--closed/ )
	await expect( page.locator( '.panel-reopen' ) ).toBeVisible()
	const mobileReopen = await page.evaluate( () => {

		const button = document.querySelector( '.panel-reopen' )
		const icon   = button?.querySelector( 'span[class*="i-"]' )
		if ( !button || !icon ) return undefined
		const box = button.getBoundingClientRect()
		return {
			rightGap  : Math.round( window.innerWidth - box.right ),
			bottomGap : Math.round( window.innerHeight - box.bottom ),
			radius    : getComputedStyle( button ).borderTopLeftRadius,
			icon      : icon.className,
		}

	} )
	expect( mobileReopen ).toMatchObject( {
		rightGap  : 16,
		bottomGap : 20,
		radius    : '50%',
	} )
	expect( mobileReopen?.icon ).toContain( 'table-columns' )

	await page.locator( 'input#s' ).fill( 'vite, react' )
	await expect( page.locator( '.compare-card' ) ).toHaveCount( 2, { timeout: 60_000 } )
	await expect( page.locator( '.page-right' ) ).not.toHaveClass( /page-right--closed/ )
	const mobileCompare = await page.evaluate( () => {

		const cards          = [ ...document.querySelectorAll( '.compare-card' ) ]
		const metrics        = [ ...document.querySelectorAll( '.compare-card--metrics > div' ) ]
		const bar            = document.querySelector( '.mobile-sheet-bar' )
		const panel          = document.querySelector( '.page-right' )
		const grid           = document.querySelector( '.compare-grid' )
		const visibleMetrics = metrics.filter( item => getComputedStyle( item ).display !== 'none' )
		return {
			cardWidths         : cards.map( card => Math.round( card.getBoundingClientRect().width ) ),
			columns            : grid ? getComputedStyle( grid ).gridTemplateColumns.split( ' ' ).filter( Boolean ).length : 0,
			visibleMetrics     : visibleMetrics.length,
			barBlur            : bar ? getComputedStyle( bar ).backdropFilter : '',
			noHorizontalScroll : panel ? panel.scrollWidth <= panel.clientWidth : false,
		}

	} )
	expect( mobileCompare.cardWidths.every( width => width > 280 ) ).toBe( true )
	expect( mobileCompare.columns ).toBe( 1 )
	expect( mobileCompare.visibleMetrics ).toBe( 8 )
	expect( mobileCompare.barBlur ).toContain( 'blur' )
	expect( mobileCompare.noHorizontalScroll ).toBe( true )

	await page.locator( '.page-right' ).evaluate( el => {

		el.scrollTop = el.scrollHeight

	} )
	await expect( page.locator( '.compare-compact' ) ).toBeVisible()
	await expect( page.locator( '.compare-deps--tabs' ) ).toBeHidden()
	await expect( page.locator( '.compare-deps--panel-head' ) ).toBeVisible()
	const mobileCompareSticky = await page.evaluate( () => {

		const bar     = document.querySelector( '.mobile-sheet-bar' )?.getBoundingClientRect()
		const sticky  = document.querySelector( '.compare-sticky' )
		const compact = document.querySelector( '.compare-compact' )
		const head    = document.querySelector( '.compare-deps--panel-head' )
		const panel   = document.querySelector( '.page-right' )
		if ( !bar || !sticky || !compact || !head || !panel ) return undefined
		const compactBox = compact.getBoundingClientRect()
		const headBox    = head.getBoundingClientRect()
		return {
			stickyPosition : getComputedStyle( sticky ).position,
			headPosition   : getComputedStyle( head ).position,
			stickyTop      : Math.round( compactBox.top ),
			barBottom      : Math.round( bar.bottom ),
			stickyHeight   : Math.round( compactBox.height ),
			stickyBottom   : Math.round( compactBox.bottom ),
			headTop        : Math.round( headBox.top ),
			headHeight     : Math.round( headBox.height ),
			scrolled       : panel.classList.contains( 'page-right--scrolled' ),
			noHorizontal   : panel.scrollWidth <= panel.clientWidth,
		}

	} )
	expect( mobileCompareSticky ).toMatchObject( {
		stickyPosition : 'sticky',
		headPosition   : 'sticky',
		scrolled       : true,
		noHorizontal   : true,
	} )
	expect( mobileCompareSticky?.stickyTop ?? 0 ).toBeGreaterThanOrEqual( ( mobileCompareSticky?.barBottom ?? 0 ) + 1 )
	expect( mobileCompareSticky?.stickyHeight ?? 999 ).toBeLessThanOrEqual( 50 )
	expect( mobileCompareSticky?.headTop ?? 0 ).toBeGreaterThanOrEqual( ( mobileCompareSticky?.stickyBottom ?? 0 ) - 1 )
	expect( mobileCompareSticky?.headTop ?? 999 ).toBeLessThanOrEqual( ( mobileCompareSticky?.stickyBottom ?? 0 ) + 40 )
	expect( mobileCompareSticky?.headHeight ?? 999 ).toBeLessThanOrEqual( 70 )
	const mobileCompareWidths = await page.evaluate( () => {

		const finder  = document.querySelector( '.finder--results' )?.getBoundingClientRect()
		const summary = document.querySelector( '.compare-sticky .compare-compact' )?.getBoundingClientRect()
		const filters = document.querySelector( '.compare-deps--panel-head' )?.getBoundingClientRect()
		if ( !finder || !summary || !filters ) return undefined
		return {
			finderWidth  : Math.round( finder.width ),
			summaryWidth : Math.round( summary.width ),
			filtersWidth : Math.round( filters.width ),
			summaryLeft  : Math.round( summary.left ),
			filtersLeft  : Math.round( filters.left ),
		}

	} )
	expect( mobileCompareWidths?.summaryWidth ).toBe( mobileCompareWidths?.finderWidth )
	expect( mobileCompareWidths?.filtersWidth ).toBe( mobileCompareWidths?.finderWidth )
	expect( mobileCompareWidths?.summaryLeft ).toBe( mobileCompareWidths?.filtersLeft )

} )

test( 'desktop results panel can be closed, reopened and resized with limits', async ( { page } ) => {

	await page.setViewportSize( {
		width  : 1280,
		height : 900,
	} )
	await page.goto( '/?s=chalk' )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'chalk', { timeout: 60_000 } )
	const panel   = page.locator( '.page-right' )
	const resizer = page.locator( '.desktop-panel-resizer' )
	await expect( resizer ).toBeVisible()
	const initialWidth = ( await panel.boundingBox() )?.width ?? 0
	expect( initialWidth ).toBeGreaterThanOrEqual( 632 )
	expect( initialWidth ).toBeLessThanOrEqual( 648 )
	const closeButton = page.locator( '.desktop-panel-close' )
	const closeBox    = await closeButton.boundingBox()
	await page.mouse.move(
		( closeBox?.x ?? 0 ) + ( closeBox?.width ?? 0 ) / 2,
		( closeBox?.y ?? 0 ) + ( closeBox?.height ?? 0 ) / 2,
	)
	await expect.poll( () => page.locator( '.floating-tooltip' ).evaluate( el => {

		const box   = el.getBoundingClientRect()
		const style = getComputedStyle( el )
		return style.visibility === 'visible'
			&& Number( style.opacity ) > 0.9
			&& el.textContent === 'Close'
			&& box.left >= 0
			&& box.right <= window.innerWidth
			&& box.top >= 0
			&& box.bottom <= window.innerHeight

	} ) ).toBe( true )
	await page.mouse.move( 10, 10 )

	const dragResizer = async ( deltaX: number ) => {

		const box = await resizer.boundingBox()
		if ( !box ) return 0
		const x = box.x + box.width / 2
		const y = box.y + box.height / 2
		await page.mouse.move( x, y )
		await page.mouse.down()
		await page.mouse.move( x + deltaX, y, { steps: 6 } )
		await page.mouse.up()
		return ( await panel.boundingBox() )?.width ?? 0

	}

	const wider = await dragResizer( -80 )
	expect( wider ).toBeGreaterThan( initialWidth + 40 )
	const maxWidth = await dragResizer( -600 )
	expect( maxWidth ).toBeGreaterThanOrEqual( 978 )
	expect( maxWidth ).toBeLessThanOrEqual( 982 )
	const minWidth = await dragResizer( 900 )
	expect( minWidth ).toBeGreaterThanOrEqual( 382 )
	expect( minWidth ).toBeLessThanOrEqual( 386 )

	await expect( page.locator( '.mobile-sheet-bar' ) ).toBeHidden()
	await page.locator( '.desktop-panel-close' ).click()
	await expect( panel ).toHaveClass( /page-right--closed/ )
	await expect( page.locator( '.page-layout' ) ).toHaveClass( /page-layout--panel-closed/ )
	await expect( page.locator( '.panel-reopen' ) ).toBeVisible()
	const reopenButton = await page.evaluate( () => {

		const button = document.querySelector( '.panel-reopen' )
		const icon   = button?.querySelector( 'span[class*="i-"]' )
		if ( !button || !icon ) return undefined
		const box = button.getBoundingClientRect()
		return {
			right         : Math.round( box.right ),
			viewportWidth : window.innerWidth,
			centerY       : Math.round( box.top + box.height / 2 ),
			viewportMidY  : Math.round( window.innerHeight / 2 ),
			icon          : icon.className,
			rightRadius   : getComputedStyle( button ).borderTopRightRadius,
		}

	} )
	expect( reopenButton ).toMatchObject( {
		right       : reopenButton?.viewportWidth,
		rightRadius : '0px',
	} )
	expect( Math.abs( ( reopenButton?.centerY ?? 0 ) - ( reopenButton?.viewportMidY ?? 0 ) ) ).toBeLessThanOrEqual( 2 )
	expect( reopenButton?.icon ).toContain( 'table-columns' )
	const closedState = await page.evaluate( () => {

		const left  = document.querySelector( '.page-left' )?.getBoundingClientRect()
		const right = document.querySelector( '.page-right' )
		return {
			leftHeight   : left ? Math.round( left.height ) : 0,
			rightDisplay : right ? getComputedStyle( right ).display : '',
		}

	} )
	expect( closedState.rightDisplay ).toBe( 'none' )
	expect( closedState.leftHeight ).toBeGreaterThan( 800 )

	await page.locator( '.panel-reopen' ).click()
	await expect( panel ).not.toHaveClass( /page-right--closed/ )
	await expect( page.locator( '.page-layout' ) ).not.toHaveClass( /page-layout--panel-closed/ )
	await expect( page.locator( '.panel-reopen' ) ).toHaveCount( 0 )
	const reopenedWidth = ( await panel.boundingBox() )?.width ?? 0
	expect( reopenedWidth ).toBeGreaterThanOrEqual( 380 )
	expect( reopenedWidth ).toBeLessThanOrEqual( 390 )

	await page.locator( '.search-submit' ).click()
	await expect( panel ).not.toHaveClass( /page-right--closed/ )

} )

test( 'applies saved theme and language before hydration and translates stats', async ( { page } ) => {

	await page.addInitScript( () => {

		window.localStorage.setItem( 'sizium:settings:v1', JSON.stringify( {
			theme    : 'dark',
			language : 'es',
		} ) )

	} )
	await page.goto( '/' )
	await expect( page.locator( 'script[src="/theme-init.js"]' ) ).toHaveCount( 1 )
	await expect( page.locator( 'html' ) ).toHaveAttribute( 'data-theme', 'dark' )
	await expect( page.locator( 'html' ) ).toHaveAttribute( 'lang', 'es' )
	await expect( page.locator( '.header--eyebrow' ) ).toHaveText( /inspector de paquetes npm/i )

	await page.locator( '.dropzone--input' ).first().setInputFiles( {
		name     : 'package.json',
		mimeType : 'application/json',
		buffer   : Buffer.from( JSON.stringify( {
			name    : 'local-i18n-pkg',
			version : '1.0.0',
		} ) ),
	} )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'local-i18n-pkg', { timeout: 60_000 } )
	await expect( page.locator( '.stat-card--label' ).first() ).toHaveText( 'Tamaño total' )
	await expect( page.locator( '.stat-card--label' ).nth( 2 ) ).toHaveText( 'Paquetes instalados' )
	await expect( page.locator( '.stat-card--sub' ).first() ).toContainText( 'árbol completo' )

} )

test( 'persists comparison dependency filter and sort in the URL', async ( { page } ) => {

	await page.setViewportSize( {
		width  : 1280,
		height : 900,
	} )
	await page.goto( '/?s=vite,react' )
	await expect( page.locator( '.compare-card' ) ).toHaveCount( 2, { timeout: 60_000 } )
	await expect( page.locator( '.compare-tab[aria-selected="true"]' ) ).toContainText( 'vite' )
	await page.locator( '#compare-filter' ).fill( 'esbuild' )
	await expect( page ).toHaveURL( /filter=esbuild/, { timeout: 5_000 } )
	await expect( page.locator( '.compare-deps--panel' ) ).toContainText( 'esbuild' )
	await page.locator( '#compare-sort' ).selectOption( 'size' )
	await expect( page ).toHaveURL( /sort=size/, { timeout: 5_000 } )

	await page.reload( { waitUntil: 'networkidle' } )
	await expect( page.locator( '.compare-card' ) ).toHaveCount( 2, { timeout: 60_000 } )
	await expect( page.locator( '#compare-filter' ) ).toHaveValue( 'esbuild' )
	await expect( page.locator( '#compare-sort' ) ).toHaveValue( 'size' )
	await expect( page.locator( '.compare-deps--panel' ) ).toContainText( 'esbuild' )

} )

test( 'mobile results sheet traps focus, closes with Escape and can be reopened', async ( { page } ) => {

	await page.setViewportSize( {
		width  : 390,
		height : 844,
	} )
	await page.goto( '/?s=chalk' )
	await expect( page.locator( '.pkg-title' ) ).toContainText( 'chalk', { timeout: 60_000 } )
	const panel = page.locator( '.page-right' )
	await expect( panel ).toHaveAttribute( 'role', 'dialog' )
	await expect( panel ).toHaveAttribute( 'aria-modal', 'true' )
	await expect.poll( () => page.evaluate( () => document.activeElement?.classList.contains( 'page-right' ) ) ).toBe( true )

	await page.keyboard.press( 'Tab' )
	expect( await page.evaluate( () => document.querySelector( '.page-right' )?.contains( document.activeElement ) ) ).toBe( true )
	await page.keyboard.press( 'Escape' )
	await expect( panel ).toHaveClass( /page-right--closed/ )
	await expect( page.locator( '.panel-reopen' ) ).toBeVisible()
	await page.locator( '.panel-reopen' ).click()
	await expect( panel ).not.toHaveClass( /page-right--closed/ )
	await expect( page.locator( '.panel-reopen' ) ).toHaveCount( 0 )

} )
