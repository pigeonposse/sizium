<script lang="ts">

	import { onMount } from 'svelte'
	import {
		JsonLd,
		MetaTags,
	} from 'svelte-meta-tags'
	import { pwaAssetsHead } from 'virtual:pwa-assets/head'
	import { pwaInfo } from 'virtual:pwa-info'

	import '../styles'
	import { page } from '$app/state'

	import { userState } from '#appstate'
	import {
		Backdrop,
		CliCallout,
		Confetti,
		FloatingTooltip,
		HeaderControls,
		PopularPackages,
	} from '#components'
	import {
		CLEAR_ICON,
		DOCUMENTATION_ICON,
		DONATE_ICON,
		GITHUB_ICON,
		PACKAGE_ICON,
	} from '#icons'
	import {
		settings,
		t,
	} from '#settings'
	import { SearchResults } from '#ui'

	let { children } = $props()

	const pkg         = userState.package
	const showResults = $derived(
		page.url.pathname === '/' && ( pkg.loading || Boolean( pkg.error ) || pkg.isCompare || Boolean( pkg.data ) ),
	)

	const SHEET_MIN_RATIO = 0.35
	const SHEET_MAX_RATIO = 0.92

	let panelOpen                              = $state( false )
	let sheetHeightRatio                       = $state( SHEET_MAX_RATIO )
	let desktopPanelWidth                      = $state<number | null>( null )
	let pageRight : HTMLDivElement | undefined = $state()
	let isNarrow                               = $state( false )
	let lastFocused : HTMLElement | null       = null
	let lastSheetQuery                         = ''
	let sheetDrag : { pointerId : number
		startY                     : number
		startRatio                 : number } | undefined
	let resizeDrag : { pointerId : number
		startX                      : number
		startWidth                  : number } | undefined

	const clampSheetRatio = ( ratio: number ) => Math.min( SHEET_MAX_RATIO, Math.max( SHEET_MIN_RATIO, ratio ) )

	const clampDesktopWidth = ( width: number ) => {

		const minWidth = Math.max( 380, window.innerWidth * 0.3 )
		const maxWidth = Math.max( minWidth + 80, window.innerWidth - Math.max( 300, window.innerWidth * 0.22 ) )
		return Math.min( maxWidth, Math.max( minWidth, width ) )

	}

	$effect( () => {

		if ( !showResults ) {

			panelOpen      = false
			lastSheetQuery = ''
			return

		}

		const query = pkg.activeQuery
		if ( pkg.loading || query !== lastSheetQuery ) {

			lastSheetQuery = query
			panelOpen      = true

		}

	} )

	onMount( () => {

		const onResize = () => {

			if ( desktopPanelWidth !== null ) desktopPanelWidth = clampDesktopWidth( desktopPanelWidth )

		}

		const media     = window.matchMedia( '(max-width: 1079px)' )
		const syncMedia = () => {

			isNarrow = media.matches

		}

		syncMedia()
		window.addEventListener( 'resize', onResize )
		media.addEventListener( 'change', syncMedia )

		const onSheetKeyDown = ( event: KeyboardEvent ) => {

			if ( !isNarrow || !panelOpen || !pageRight ) return

			if ( event.key === 'Escape' ) {

				event.preventDefault()
				panelOpen = false
				return

			}

			if ( event.key !== 'Tab' ) return

			const focusable = Array.from( pageRight.querySelectorAll<HTMLElement>(
				'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
			) ).filter( element => element.getClientRects().length > 0 )

			if ( !focusable.length ) {

				event.preventDefault()
				pageRight.focus()
				return

			}

			const first  = focusable[0]
			const last   = focusable[focusable.length - 1]
			const active = document.activeElement

			if ( event.shiftKey && ( active === first || active === pageRight ) ) {

				event.preventDefault()
				last.focus()

			}
			else if ( !event.shiftKey && active === last ) {

				event.preventDefault()
				first.focus()

			}

		}

		document.addEventListener( 'keydown', onSheetKeyDown )

		return () => {

			window.removeEventListener( 'resize', onResize )
			media.removeEventListener( 'change', syncMedia )
			document.removeEventListener( 'keydown', onSheetKeyDown )

		}

	} )

	$effect( () => {

		if ( typeof document === 'undefined' || !pageRight ) return
		const open = showResults && isNarrow && panelOpen

		if ( open ) {

			const active = document.activeElement
			if ( active instanceof HTMLElement && !pageRight.contains( active ) ) lastFocused = active

			const frame = requestAnimationFrame( () => {

				if ( open && pageRight ) pageRight.focus( { preventScroll: true } )

			} )
			return () => cancelAnimationFrame( frame )

		}

		if ( isNarrow && lastFocused ) {

			const target = lastFocused
			lastFocused  = null
			if ( target.isConnected && !pageRight.contains( target ) ) target.focus( { preventScroll: true } )

		}

	} )

	const onSheetPointerDown = ( event: PointerEvent ) => {

		if ( window.matchMedia( '(min-width: 1080px)' ).matches ) return
		const bar   = event.currentTarget as HTMLElement
		const panel = bar.closest( '.page-right' ) as HTMLElement | null
		if ( !panel ) return
		sheetDrag = {
			pointerId  : event.pointerId,
			startY     : event.clientY,
			startRatio : panel.getBoundingClientRect().height / window.innerHeight,
		}
		bar.setPointerCapture?.( event.pointerId )

	}

	const onSheetPointerMove = ( event: PointerEvent ) => {

		if ( !sheetDrag || event.pointerId !== sheetDrag.pointerId ) return
		const delta      = sheetDrag.startY - event.clientY
		sheetHeightRatio = clampSheetRatio( sheetDrag.startRatio + delta / window.innerHeight )

	}

	const onSheetPointerUp = ( event: PointerEvent ) => {

		if ( !sheetDrag || event.pointerId !== sheetDrag.pointerId ) return
		const bar = event.currentTarget as HTMLElement
		bar.releasePointerCapture?.( event.pointerId )
		sheetDrag = undefined

	}

	const onResizePointerDown = ( event: PointerEvent ) => {

		if ( !window.matchMedia( '(min-width: 1080px)' ).matches ) return
		event.preventDefault()
		const handle = event.currentTarget as HTMLElement
		const panel  = document.querySelector( '.page-right' ) as HTMLElement | null
		if ( !panel ) return
		resizeDrag = {
			pointerId  : event.pointerId,
			startX     : event.clientX,
			startWidth : panel.getBoundingClientRect().width,
		}
		handle.setPointerCapture?.( event.pointerId )

	}

	const onResizePointerMove = ( event: PointerEvent ) => {

		if ( !resizeDrag || event.pointerId !== resizeDrag.pointerId ) return
		const delta       = event.clientX - resizeDrag.startX
		desktopPanelWidth = clampDesktopWidth( resizeDrag.startWidth - delta )

	}

	const onResizePointerUp = ( event: PointerEvent ) => {

		if ( !resizeDrag || event.pointerId !== resizeDrag.pointerId ) return
		const handle = event.currentTarget as HTMLElement
		handle.releasePointerCapture?.( event.pointerId )
		resizeDrag = undefined

	}

	const onResizeKeyDown = ( event: KeyboardEvent ) => {

		if ( !showResults ) return
		const panel = document.querySelector( '.page-right' ) as HTMLElement | null
		const start = desktopPanelWidth ?? panel?.getBoundingClientRect().width ?? 0
		let next : number
		if ( event.key === 'ArrowLeft' ) next = start + 24
		else if ( event.key === 'ArrowRight' ) next = start - 24
		else if ( event.key === 'Home' ) next = 0
		else if ( event.key === 'End' ) next = Number.POSITIVE_INFINITY
		else return
		event.preventDefault()
		desktopPanelWidth = clampDesktopWidth( next )

	}

	const pwaLinks = pwaAssetsHead.links
		.map( link => `<link ${Object.entries( link )
			.filter( ( [ , value ] ) => value !== undefined )
			.map( ( [ key, value ] ) => `${key}="${value}"` )
			.join( ' ' )} />` )
		.join( '' )

	onMount( () => {

		settings.init()
		console.log( LOGO_ASCII )

	} )

</script>

<svelte:head>
	{@html pwaInfo ? pwaInfo.webManifest.linkTag : ''}
	{@html pwaInfo?.registerSW?.scriptTag ?? ''}
	{#if pwaAssetsHead.themeColor}
		<meta
			name="theme-color"
			content={pwaAssetsHead.themeColor.content}
		/>
	{/if}
	{@html pwaLinks}
</svelte:head>

<MetaTags {...page.data.meta} />
{#if page.data.jsonld}
	<JsonLd {...page.data.jsonld} />
{/if}

{#snippet footerLink( href: string, label: string, icon: string )}
	<a
		class={[
			'footer--link',
			'tooltip',
			'tooltip--top',
		]}
		aria-label={label}
		href={href}
		rel="noopener noreferrer"
		target="_blank"
	>
		<span class={icon}></span>
		<span class="sr-only">{label}</span>
	</a>
{/snippet}

<Backdrop />
<section
	class="section--bg"
	aria-hidden="true"
>
	<Confetti />
</section>

<main class={[ 'section--main', showResults && 'section--main--split' ]}>
	<div
		style={desktopPanelWidth === null ? undefined : `--page-right-width: ${desktopPanelWidth}px`}
		class={[
			'page-layout',
			showResults && 'page-layout--split',
			showResults && !panelOpen && 'page-layout--panel-closed',
		]}
	>
		<div class="page-left">
			<header class="header">
				<div class="header--brand">
					<div class="header--logo">
						<img
							class="header--img"
							alt={`${MAIN_PKG.extra.productName} logo`}
							height="80"
							src="/favicon.png"
							width="80"
						>
					</div>
					<div class="header--titles">
						<span class="header--eyebrow">{t( 'eyebrow' )}</span>
						<h1 class="header--title">{MAIN_PKG.extra.productName.toUpperCase()}</h1>
					</div>
				</div>
				<p class="header--subtitle">
					{@html t( 'subtitleHtml' )}
				</p>
				<p class="header--subtitle header--subtitle--secondary">
					{t( 'subtitleSecondary' )}
				</p>
				<div class="header--badges">
					<div class="header--meta">
						<a
							class="badge badge--primary"
							href={MAIN_PKG.repository.url}
							rel="noopener noreferrer"
							target="_blank"
						>{t( 'openSource' )}</a>
						<a
							class="badge badge--primary"
							href={MAIN_PKG.extra.licenseURL}
							rel="noopener noreferrer"
							target="_blank"
						>{t( 'freeMit' )}</a>
						<span class="badge badge--tertiary">{t( 'serverless' )}</span>
					</div>
					<HeaderControls />
				</div>
			</header>

			<article class="article">
				{@render children()}
			</article>

			<CliCallout />
			<PopularPackages />

			<footer class="footer">
				<div
					class="footer--links"
					aria-label={t( 'footerNav' )}
				>
					{@render footerLink( MAIN_PKG.repository.url, t( 'repository' ), GITHUB_ICON )}
					{@render footerLink( MAIN_PKG.extra.docsURL, t( 'documentation' ), DOCUMENTATION_ICON )}
					{@render footerLink( MAIN_PKG.funding.url, t( 'donate' ), DONATE_ICON )}
				</div>
				<p class="footer--copy">
					© {new Date().getFullYear()}
					<a
						href={MAIN_PKG.extra.collective.web}
						rel="noopener noreferrer"
						target="_blank"
					>{MAIN_PKG.extra.collective.name}</a>
				</p>
				<span class="footer--version">v{PKG.version}</span>
			</footer>
		</div>
		{#if showResults}
			<button
				class={[ 'mobile-sheet-backdrop', panelOpen && 'mobile-sheet-backdrop--open' ]}
				aria-label={t( 'close' )}
				onclick={() => panelOpen = false}
				tabindex={panelOpen ? 0 : -1}
				type="button"
			></button>
			<div
				bind:this={pageRight}
				style={`--sheet-height: ${Math.round( sheetHeightRatio * 1000 ) / 10}dvh`}
				class={[ 'page-right', !panelOpen && 'page-right--closed' ]}
				aria-label={t( 'resultsPanel' )}
				aria-modal={isNarrow && panelOpen ? 'true' : undefined}
				role={isNarrow ? 'dialog' : 'region'}
				tabindex="-1"
			>
				<div
					class="mobile-sheet-bar"
					aria-label={t( 'resizePanel' )}
					onpointercancel={onSheetPointerUp}
					onpointerdown={onSheetPointerDown}
					onpointermove={onSheetPointerMove}
					onpointerup={onSheetPointerUp}
					role="group"
				>
					<span
						class="mobile-sheet-handle"
						aria-hidden="true"
					></span>
				</div>
				<SearchResults />
			</div>
			<button
				class="icon-link desktop-panel-close tooltip tooltip--top"
				aria-label={t( 'close' )}
				onclick={() => panelOpen = false}
				title={t( 'close' )}
				type="button"
			>
				<span class={CLEAR_ICON}></span>
			</button>
			<button
				class="desktop-panel-resizer"
				aria-label={t( 'resizePanel' )}
				onkeydown={onResizeKeyDown}
				onpointercancel={onResizePointerUp}
				onpointerdown={onResizePointerDown}
				onpointermove={onResizePointerMove}
				onpointerup={onResizePointerUp}
				title={t( 'resizePanel' )}
				type="button"
			></button>
		{/if}
		{#if showResults && !panelOpen}
			<button
				class="panel-reopen tooltip tooltip--top"
				aria-label={t( 'showResults' )}
				onclick={() => panelOpen = true}
				title={t( 'showResults' )}
				type="button"
			>
				<span class={PACKAGE_ICON}></span>
			</button>
		{/if}
	</div>

</main>
<FloatingTooltip />
