<script lang="ts">

	import { SiziumFilter } from '@sizium/core'
	import { tick } from 'svelte'

	import DepLinks from './dep-links.svelte'
	import DependencyItem from './dependency.svelte'
	import DepsFilters from './deps-filters.svelte'

	import type {
		CompareResult,
		PkgData,
		PkgInfo,
	} from '#appstate'

	import {
		PAGE_SIZE,
		userState,
	} from '#appstate'
	import { Badge } from '#components'
	import {
		ALERT_ICON,
		CHECK_ICON,
		CLEAR_ICON,
		COMPARE_ICON,
		DOWNLOAD_ICON,
		INSPECT_ICON,
		PACKAGE_ICON,
	} from '#icons'
	import {
		getSortLabel,
		t,
	} from '#settings'
	import { roundToTwoDecimals } from '#utils'

	let { results }: { results: CompareResult[] } = $props()

	const pkg = userState.package

	const getMain = ( data: NonNullable<CompareResult['data']> ): PkgInfo => {

		return data.packages.find( item => item.name === data.id && item.level === 0 )
			|| data.packages.find( item => item.name === data.id )
			|| data.packages[0]

	}

	const sourceLabel = ( source: CompareResult['source'] ) => {

		if ( source === 'local' ) return t( 'sourceLocalFile' )
		if ( source === 'local-dir' ) return t( 'sourceLocalDir' )
		if ( source === 'url' ) return t( 'sourceUrl' )
		return t( 'sourceRegistry' )

	}

	const hasInstallScripts = ( data: NonNullable<CompareResult['data']> ) => {

		return data.packages.some( item => Boolean( item.lifeCycleScripts && Object.keys( item.lifeCycleScripts ).includes( 'install' ) ) )

	}

	const maxSize = $derived(
		Math.max( 1, ...results.map( result => result.data?.size || 0 ) ),
	)

	const barWidth = ( size: number ) => {

		return Math.max( Math.min( ( size / maxSize ) * 100, 100 ), 3 )

	}

	type Card = {
		result    : CompareResult
		data      : NonNullable<CompareResult['data']> | undefined
		main      : PkgInfo | undefined
		depsCount : number
		install   : boolean
	}

	const cards: Card[] = $derived( results.map( result => {

		const data = result.data
		const main = data ? getMain( data ) : undefined
		return {
			result,
			data,
			main,
			depsCount : main ? Object.keys( main.dependencies || {} ).length : 0,
			install   : data ? hasInstallScripts( data ) : false,
		}

	} ) )

	const availableCards = $derived( cards.filter( card => card.data && card.main ) )

	const totals = $derived.by( () => {

		return availableCards.reduce( ( acc, card ) => {

			if ( !card.data || !card.main ) return acc
			acc.sizeMB   += card.data.sizeMB
			acc.sizeKB   += card.data.sizeKB
			acc.packages += card.data.packageNum
			acc.deps     += card.depsCount
			acc.unpacked += card.main.unpackedSizeMB
			return acc

		}, {
			sizeMB   : 0,
			sizeKB   : 0,
			packages : 0,
			deps     : 0,
			unpacked : 0,
		} )

	} )

	let selectedQuery                      = $state( '' )
	let visible                            = $state( PAGE_SIZE )
	let highlightedId : string | undefined = $state( undefined )
	let highlightTimer: ReturnType<typeof setTimeout> | undefined

	const activeCard = $derived(
		availableCards.find( card => card.result.query === selectedQuery ) || availableCards[0],
	)

	const activeIndex = $derived(
		Math.max( availableCards.findIndex( card => card.result.query === activeCard?.result.query ), 0 ),
	)

	const activeData: PkgData | undefined = $derived.by( () => {

		const card = activeCard
		if ( !card?.data || !card.main ) return undefined

		const filterValue = pkg.filter.trim()
		const app         = new SiziumFilter( {
			...card.data,
			packages : [ ...card.data.packages ],
		} )
		const result      = app.run( {
			sort   : pkg.sortBy,
			filter : filterValue || undefined,
		} )
		const packages    = 'filtered' in result ? result.filtered : result.packages

		return {
			...card.data,
			main                       : card.main,
			packages                   : packages,
			filtered                   : packages,
			filter                     : filterValue || undefined,
			isFiltered                 : Boolean( filterValue ),
			hasLifeCycleInstallScripts : hasInstallScripts( card.data ),
		} as PkgData

	} )

	const visiblePackages = $derived( activeData?.packages.slice( 0, visible ) || [] )
	const remaining       = $derived( Math.max( ( activeData?.packages.length || 0 ) - visible, 0 ) )
	const hasMore         = $derived( remaining > 0 )

	$effect( () => {

		void activeCard?.result.query
		void pkg.filter
		void pkg.sortBy
		visible = PAGE_SIZE

	} )

	$effect( () => {

		return () => {

			if ( highlightTimer ) clearTimeout( highlightTimer )

		}

	} )

	const selectTab = ( query: string ) => {

		selectedQuery = query
		pkg.filter    = ''
		visible       = PAGE_SIZE
		highlightedId = undefined

	}

	const removePackage = async ( query: string ) => {

		const remaining = results.filter( result => result.query !== query ).map( result => result.query )
		if ( !remaining.length ) {

			pkg.clear()
			return

		}

		await pkg.selectCompare( remaining.join( ', ' ) )

	}

	const isCardInteractive = ( event: Event ) => {

		const target      = event.target as Element | null
		const interactive = target?.closest( 'a, button, input, select, textarea, summary' )
		return Boolean( interactive && interactive !== event.currentTarget )

	}

	const selectCard = ( event: MouseEvent, card: Card ) => {

		if ( !card.data || !card.main || isCardInteractive( event ) ) return
		selectTab( card.result.query )

	}

	const onTabKeyDown = ( event: KeyboardEvent, index: number ) => {

		const keys = [
			'ArrowRight',
			'ArrowLeft',
			'Home',
			'End',
		]
		if ( !keys.includes( event.key ) ) return
		event.preventDefault()

		let next = index
		if ( event.key === 'ArrowRight' ) next = ( index + 1 ) % availableCards.length
		else if ( event.key === 'ArrowLeft' ) next = ( index - 1 + availableCards.length ) % availableCards.length
		else if ( event.key === 'Home' ) next = 0
		else if ( event.key === 'End' ) next = availableCards.length - 1

		const card = availableCards[next]
		if ( !card ) return
		selectTab( card.result.query )
		document.getElementById( `compare-tab-${next}` )?.focus()

	}

	const goTo = async ( id: string ) => {

		if ( !activeData ) return

		if ( pkg.filter.trim() ) {

			pkg.filter = ''
			await tick()

		}

		const index = activeData.packages.findIndex( item => item.id === id )
		if ( index === -1 ) return

		if ( index >= visible ) {

			visible = index + 1
			await tick()

		}

		const element = document.getElementById( id )
		if ( !element ) return

		highlightedId = id
		if ( highlightTimer ) clearTimeout( highlightTimer )
		highlightTimer = setTimeout( () => {

			if ( highlightedId === id ) highlightedId = undefined

		}, 2_200 )

		element.scrollIntoView( {
			behavior : window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ? 'auto' : 'smooth',
			block    : 'center',
		} )

	}

</script>

{#snippet removeButton( query: string, label: string )}
	<button
		class="icon-link compare-card--remove tooltip tooltip--top"
		aria-label={t( 'removeCompare', { name: label } )}
		onclick={() => void removePackage( query )}
		title={t( 'removeCompare', { name: label } )}
		type="button"
	>
		<span class={CLEAR_ICON}></span>
	</button>
{/snippet}

<section class="compare">
	<div class="compare-main">
		<div class="container-pkg">
			<div class="container--header">
				<div class="pkg-heading">
					<span class="pkg-eyebrow">
						<span class={COMPARE_ICON}></span>
						{t( 'comparison' )}
					</span>
					<h2 class="compare--title">{t( 'packagesCompared', { count: results.length } )}</h2>
					<p class="compare--subtitle">{t( 'compareSubtitle' )}</p>
				</div>
				<div class="pkg-actions">
					<button
						class="icon-link download-button tooltip tooltip--top"
						aria-label={t( 'downloadJson' )}
						onclick={() => pkg.downloadJSON()}
						title={t( 'downloadJson' )}
						type="button"
					>
						<span class={DOWNLOAD_ICON}></span>
					</button>
				</div>
			</div>

			<div
				class="compare-totals"
				aria-label={t( 'compareTotalsHint' )}
				role="group"
			>
				<div class="compare-total compare-total--primary">
					<span class="compare-total--label">{t( 'compareTotalWeight' )}</span>
					<strong>{roundToTwoDecimals( totals.sizeMB )} MB</strong>
					<small>{roundToTwoDecimals( totals.sizeKB )} KB</small>
				</div>
				<div class="compare-total">
					<span class="compare-total--label">{t( 'compareTotalPackages' )}</span>
					<strong>{totals.packages}</strong>
				</div>
				<div class="compare-total">
					<span class="compare-total--label">{t( 'compareTotalDeps' )}</span>
					<strong>{totals.deps}</strong>
				</div>
				<div class="compare-total">
					<span class="compare-total--label">{t( 'compareTotalUnpacked' )}</span>
					<strong>{roundToTwoDecimals( totals.unpacked )} MB</strong>
				</div>
			</div>

			<div class="compare-grid">
				{#each cards as card ( card.result.query )}
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
					<article
						class={[ 'compare-card', activeCard?.result.query === card.result.query && 'compare-card--selected' ]}
						onclick={event => selectCard( event, card )}
					>
						{#if card.result.loading}
							<div class="skeleton skeleton--line"></div>
							<div class="skeleton skeleton--line skeleton--short"></div>
						{:else if card.result.error}
							<div class="compare-card--head">
								<Badge type="danger">{sourceLabel( card.result.source )}</Badge>
								<div class="compare-card--head-meta">
									{@render removeButton( card.result.query, card.result.query )}
								</div>
							</div>
							<h2 class="compare-card--title">{card.result.query}</h2>
							<p class="compare-card--desc compare-card--error">{card.result.error}</p>
						{:else if card.data && card.main}
							<div class="compare-card--head">
								<Badge type="tertiary">{sourceLabel( card.result.source )}</Badge>
								<div class="compare-card--head-meta">
									<span class="compare-card--version">v{card.main.version}</span>
									<button
										class="icon-link compare-card--select tooltip tooltip--top"
										aria-label={t( 'selectCompare', { name: card.main.name } )}
										aria-pressed={activeCard?.result.query === card.result.query}
										onclick={() => selectTab( card.result.query )}
										title={t( 'selectCompare', { name: card.main.name } )}
										type="button"
									>
										<span class={activeCard?.result.query === card.result.query ? CHECK_ICON : COMPARE_ICON}></span>
									</button>
									{@render removeButton( card.result.query, card.main.name )}
								</div>
							</div>
							<h2 class="compare-card--title">
								<a
									href={card.main.url.npm}
									rel="noopener noreferrer"
									target="_blank"
								>{card.main.name}</a>
							</h2>
							{#if card.main.description}
								<p class="compare-card--desc">{card.main.description}</p>
							{/if}

							<div class="compare-card--size">
								<strong>{roundToTwoDecimals( card.data.sizeMB )}</strong>
								<span>MB</span>
								<i>{roundToTwoDecimals( card.data.sizeKB )} KB</i>
							</div>
							<div
								class="compare-card--bar"
								aria-hidden="true"
							>
								<span style={`width:${barWidth( card.data.size )}%`}></span>
							</div>

							<dl class="compare-card--metrics">
								<div>
									<dt>{t( 'unpacked' )}</dt>
									<dd>{roundToTwoDecimals( card.main.unpackedSizeMB )} MB</dd>
								</div>
								<div>
									<dt>{t( 'packages' )}</dt>
									<dd>{card.data.packageNum}</dd>
								</div>
								<div>
									<dt>{t( 'dependencies' )}</dt>
									<dd>{card.depsCount}</dd>
								</div>
								<div>
									<dt>{t( 'module' )}</dt>
									<dd>{card.main.isESM ? 'ESM' : card.main.isCommonJS ? 'CommonJS' : t( 'moduleUnknown' )}</dd>
								</div>
								<div>
									<dt>{t( 'license' )}</dt>
									<dd>{card.main.license || '—'}</dd>
								</div>
								<div>
									<dt>{t( 'types' )}</dt>
									<dd>{card.main.types ? t( 'yes' ) : t( 'no' )}</dd>
								</div>
							</dl>

							{#if card.install}
								<div class="compare-card--install">
									<span class={ALERT_ICON}></span>
									{t( 'installScriptsDetected' )}
								</div>
							{/if}

							<div class="compare-card--actions">
								<DepLinks pkg={card.main} />
								<button
									class="button button--primary button--compact"
									onclick={() => void pkg.selectCompare( card.result.query )}
									type="button"
								>
									<span class={INSPECT_ICON}></span>
									{t( 'inspect' )}
								</button>
							</div>
						{/if}
					</article>
				{/each}
			</div>
		</div>
		{#if availableCards.length > 0}
			<div class="compare-deps--bar">
				<div class="compare-deps--heading">
					<h3 class="compare-deps--title">
						<span class={PACKAGE_ICON}></span>
						{t( 'dependencies' )}
					</h3>
					<span class="compare-deps--hint">{t( 'compareTabsLabel' )}</span>
				</div>
				<div
					class="compare-deps--tabs"
					aria-label={t( 'compareTabsLabel' )}
					role="tablist"
				>
					{#each availableCards as card, index ( card.result.query )}
						<button
							id={`compare-tab-${index}`}
							class={[ 'compare-tab', activeCard?.result.query === card.result.query && 'compare-tab--active' ]}
							aria-controls="compare-deps-panel"
							aria-selected={activeCard?.result.query === card.result.query}
							onclick={() => selectTab( card.result.query )}
							onkeydown={event => onTabKeyDown( event, index )}
							role="tab"
							tabindex={activeCard?.result.query === card.result.query ? 0 : -1}
							type="button"
						>
							<span class="compare-tab--name">{card.main?.name || card.result.query}</span>
							{#if card.data}
								<span class="compare-tab--size">{roundToTwoDecimals( card.data.sizeMB )} MB</span>
							{/if}
						</button>
					{/each}
				</div>
			</div>
		{/if}
	</div>

	{#if availableCards.length > 0}
		<div class="compare-sticky">
			<div class="compare-compact">
				<span class="compare-compact--label">
					{t( 'packagesCompared', { count: results.length } )}
					<span class="compare-compact--total">· {roundToTwoDecimals( totals.sizeMB )} MB</span>
				</span>
				<div class="compare-compact--items">
					{#each availableCards as card ( card.result.query )}
						<span class={[ 'compare-compact--pkg', activeCard?.result.query === card.result.query && 'compare-compact--pkg-active' ]}>
							<button
								class="compare-compact--select"
								onclick={() => selectTab( card.result.query )}
								type="button"
							>
								<strong>{card.main?.name || card.result.query}</strong>
								{#if card.data}
									<span>{roundToTwoDecimals( card.data.sizeMB )} MB</span>
								{/if}
							</button>
							<span class="compare-compact--remove">
								<button
									aria-label={t( 'removeCompare', { name: card.main?.name || card.result.query } )}
									onclick={() => void removePackage( card.result.query )}
									title={t( 'removeCompare', { name: card.main?.name || card.result.query } )}
									type="button"
								>
									<span class={CLEAR_ICON}></span>
								</button>
							</span>
						</span>
					{/each}
				</div>
			</div>
		</div>
	{/if}

	{#if availableCards.length > 0}
		<div class="compare-deps">
			<div
				id="compare-deps-panel"
				class="compare-deps--panel"
				aria-labelledby={`compare-tab-${activeIndex}`}
				role="tabpanel"
				tabindex="0"
			>
				{#if activeCard?.main && activeData}
					<div class="compare-deps--panel-head">
						<div class="compare-deps--pkg">
							<div class="compare-deps--pkg-name">
								<strong>{activeCard.main.name}</strong>
								<span>v{activeCard.main.version}</span>
							</div>
							<p class="deps--subtitle">
								{#if activeData.isFiltered}
									{t( 'filteredFrom', {
										total : activeData.packageNum,
										sort  : getSortLabel( pkg.sortBy ),
									} )}
								{:else}
									{t( 'packagesInTree', {
										count : activeData.packageNum,
										sort  : getSortLabel( pkg.sortBy ),
									} )}
								{/if}
							</p>
						</div>
						<DepsFilters
							idPrefix="compare"
							bind:filter={pkg.filter}
							bind:sortBy={pkg.sortBy}
						/>
					</div>

					{#if activeData.packages.length > 0}
						<div class="deps--list">
							{#each visiblePackages as dependency ( dependency.id )}
								<DependencyItem
									data={activeData}
									{highlightedId}
									onNavigate={goTo}
									pkg={dependency}
								/>
							{/each}
						</div>
						{#if hasMore}
							<div class="deps--more">
								<button
									class="button button--ghost"
									onclick={() => visible += PAGE_SIZE}
									type="button"
								>
									{t( 'showMore', { count: Math.min( PAGE_SIZE, remaining ) } )}
								</button>
								<span>{t( 'showing', {
									shown : visiblePackages.length,
									total : activeData.packages.length,
								} )}</span>
							</div>
						{/if}
					{:else}
						<div class="alert">
							{t( 'noDepsMatch' )} <strong>{pkg.filter}</strong>. {t( 'tryAnotherFilter' )}
						</div>
					{/if}
				{/if}
			</div>
		</div>
	{/if}
</section>
