<script lang="ts">

	import {
		PAGE_SIZE,
		userState,
	} from '#appstate'
	import {
		Badge,
		Popover,
	} from '#components'
	import {
		ALERT_ICON,
		DOWNLOAD_ICON,
		INFO_ICON,
		PACKAGE_ICON,
	} from '#icons'
	import {
		getSortLabel,
		t,
	} from '#settings'
	import {
		Compare,
		DepLinks,
		DepMain,
		DependencyItem,
		DepsFilters,
	} from '#ui'
	import { roundToTwoDecimals } from '#utils'

	const pkg = userState.package

	let resultsRoot : HTMLDivElement | undefined = $state()

	$effect( () => {

		void pkg.activeQuery
		void pkg.loading
		void pkg.isCompare

		if ( typeof window === 'undefined' ) return
		const root = resultsRoot
		if ( !root ) return
		const panel = root.closest( '.page-right' ) as HTMLElement | null
		if ( !panel ) return

		let raf = 0

		const measureCompact = () => {

			const compact = root.querySelector( '.result-sticky .pkg-compact, .compare-sticky .compare-compact' ) as HTMLElement | null
			if ( !compact ) return
			const height = compact.getBoundingClientRect().height
			if ( height > 0 ) panel.style.setProperty( '--panel-compact-height', `${Math.ceil( height )}px` )

		}

		const update = () => {

			const overview = root.querySelector( '.compare-main, .result .container-pkg' ) as HTMLElement | null
			const anchor   = root.querySelector( '.result-sticky, .compare-sticky' ) as HTMLElement | null
			if ( !overview || !anchor ) {

				panel.classList.remove( 'page-right--scrolled' )
				return

			}

			const panelRect  = panel.getBoundingClientRect()
			const panelStyle = getComputedStyle( panel )
			const padTop     = Number.parseFloat( panelStyle.paddingTop ) || 0
			const topOffset  = Number.parseFloat( getComputedStyle( anchor ).top ) || 0
			const barTop     = panelRect.top + padTop + topOffset
			const isScrolled = overview.getBoundingClientRect().bottom <= barTop + 1
			panel.classList.toggle( 'page-right--scrolled', isScrolled )

		}

		const schedule = () => {

			if ( raf ) return
			raf = requestAnimationFrame( () => {

				raf = 0
				measureCompact()
				update()

			} )

		}

		const resizeObserver = new ResizeObserver( schedule )
		resizeObserver.observe( panel )
		resizeObserver.observe( root )

		schedule()
		panel.addEventListener( 'scroll', schedule, { passive: true } )
		window.addEventListener( 'resize', schedule )

		return () => {

			if ( raf ) cancelAnimationFrame( raf )
			resizeObserver.disconnect()
			panel.removeEventListener( 'scroll', schedule )
			window.removeEventListener( 'resize', schedule )
			panel.classList.remove( 'page-right--scrolled' )
			panel.style.removeProperty( '--panel-compact-height' )

		}

	} )

</script>

<div
	bind:this={resultsRoot}
	class="finder--results"
>
	{#if pkg.loading}
		<div
			class="loading-card"
			aria-live="polite"
		>
			<div class="loading-card--head">
				<span
					class="spinner"
					aria-hidden="true"
				></span>
				{#if pkg.isCompare}
					{t( 'loadingComparing' )} <strong>{pkg.activeQuery}</strong>...
				{:else}
					{t( 'loadingResolving' )} <strong>{pkg.activeQuery || pkg.query}</strong>...
				{/if}
			</div>
			<div class="skeleton-grid">
				<div class="skeleton skeleton--card"></div>
				<div class="skeleton skeleton--card"></div>
				<div class="skeleton skeleton--card"></div>
				<div class="skeleton skeleton--card"></div>
			</div>
			<div class="skeleton skeleton--line"></div>
			<div class="skeleton skeleton--line skeleton--short"></div>
		</div>
	{/if}

	{#if pkg.error}
		<div
			class="alert alert--error"
			role="alert"
		>
			<span class={ALERT_ICON}></span>
			<div>
				<strong>{t( 'errorPackageTitle' )}</strong>
				<p>{pkg.error}</p>
			</div>
		</div>
	{/if}

	{#if !pkg.loading && pkg.isCompare}
		{#key pkg.activeQuery}
			<Compare results={pkg.compareResults} />
		{/key}
	{/if}

	{#if !pkg.isCompare}
		{#if pkg.data}
			<section class="result">
				<div class="container-pkg">
					<div class="container--header">
						<div class="pkg-heading">
							<span class="pkg-eyebrow">
								<span class={PACKAGE_ICON}></span>
								{t( 'packageOverview' )}
							</span>
							<h2 class="pkg-title">
								<a
									href={pkg.data.main.url.npm}
									rel="noopener noreferrer"
									target="_blank"
								>{pkg.data.main.name}</a>
								<span class="pkg-version">v{pkg.data.main.version}</span>
							</h2>
							{#if pkg.data.main.description}
								<p class="pkg-description">{pkg.data.main.description}</p>
							{/if}
							<div class="pkg-badges">
								{#if pkg.source === 'local'}
									<Badge type="success">{t( 'badgeLocalFile' )}</Badge>
								{:else if pkg.source === 'local-dir'}
									<Badge type="success">{t( 'badgeLocalDir' )}</Badge>
								{:else if pkg.source === 'url'}
									<Badge type="success">{t( 'badgeUrl' )}</Badge>
								{/if}
								{#if pkg.data.main.author?.name && pkg.data.main.author?.url}
									<Badge
										link={{
											href   : pkg.data.main.author.url,
											target : '_blank',
											rel    : 'noopener noreferrer',
										}}
									>
										{t( 'byAuthor' )} <b>{pkg.data.main.author.name}</b>
									</Badge>
								{/if}
								{#if pkg.data.main.license}
									<Badge>{pkg.data.main.license}</Badge>
								{/if}
							</div>
						</div>
						<div class="pkg-actions">
							<DepLinks pkg={pkg.data.main} />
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

					<DepMain data={pkg.data} />

					{#if pkg.data.hasLifeCycleInstallScripts}
						<div class="install-warning">
							<span class="install-warning--icon"><span class={ALERT_ICON}></span></span>
							<div>
								<strong>{t( 'installScriptsDetected' )}</strong>
								{#if pkg.data.main.lifeCycleScripts && pkg.hasInstallScript( pkg.data.main )}
									<p>{t( 'installScriptsPackage' )}</p>
								{:else}
									<p>{t( 'installScriptsDeps' )}</p>
								{/if}
								<p class="install-warning--hint">{t( 'installScriptsHint' )}</p>
							</div>
						</div>
					{/if}
				</div>

				<div class="result-sticky">
					<div class="pkg-compact">
						<span class="pkg-compact--identity">
							<a
								href={pkg.data.main.url.npm}
								rel="noopener noreferrer"
								target="_blank"
							>{pkg.data.main.name}</a>
							<span>v{pkg.data.main.version}</span>
						</span>
						<span class="pkg-compact--metric">
							<strong>{roundToTwoDecimals( pkg.data.sizeMB )} MB</strong>
						</span>
						<span class="pkg-compact--metric">
							<strong>{pkg.data.packageNum}</strong> {t( 'packages' ).toLowerCase()}
						</span>
						<Popover.Root class="pkg-compact--info">
							<span
								class="icon-link pkg-compact--info-btn"
								aria-label={t( 'details' )}
							><span class={INFO_ICON}></span></span>
							<Popover.Content>
								<div class="pkg-compact--details">
									<dl class="pkg-compact--dl">
										<div>
											<dt>{t( 'unpacked' )}</dt>
											<dd>{roundToTwoDecimals( pkg.data.main.unpackedSizeMB )} MB</dd>
										</div>
										<div>
											<dt>{t( 'packages' )}</dt>
											<dd>{pkg.data.packageNum}</dd>
										</div>
										<div>
											<dt>{t( 'module' )}</dt>
											<dd>{pkg.data.main.isESM ? 'ESM' : pkg.data.main.isCommonJS ? 'CommonJS' : t( 'moduleUnknown' )}</dd>
										</div>
										<div>
											<dt>{t( 'license' )}</dt>
											<dd>{pkg.data.main.license || '—'}</dd>
										</div>
										<div>
											<dt>{t( 'types' )}</dt>
											<dd>{pkg.data.main.types ? t( 'yes' ) : t( 'no' )}</dd>
										</div>
									</dl>
									<DepLinks pkg={pkg.data.main} />
								</div>
							</Popover.Content>
						</Popover.Root>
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

				{#if pkg.data.packages.length > 1 || pkg.data.isFiltered}
					<div class="deps">
						<div class="deps--header">
							<div>
								<h2 class="deps--title">
									{t( 'dependencies' )}
									<Badge type="secondary">{pkg.packages.length}</Badge>
								</h2>
								<p class="deps--subtitle">
									{#if pkg.data.isFiltered}
										{t( 'filteredFrom', {
											total : pkg.data.packageNum,
											sort  : getSortLabel( pkg.sortBy ),
										} )}
									{:else}
										{t( 'packagesInTree', {
											count : pkg.data.packageNum,
											sort  : getSortLabel( pkg.sortBy ),
										} )}
									{/if}
								</p>
							</div>
							<DepsFilters
								idPrefix="result"
								bind:filter={pkg.filter}
								bind:sortBy={pkg.sortBy}
							/>
						</div>

						{#if pkg.packages.length > 0}
							<div class="deps--list">
								{#each pkg.visiblePackages as dependency ( dependency.id )}
									<DependencyItem
										data={pkg.data}
										pkg={dependency}
									/>
								{/each}
							</div>
							{#if pkg.hasMore}
								<div class="deps--more">
									<button
										class="button button--ghost"
										onclick={() => pkg.showMore()}
										type="button"
									>
										{t( 'showMore', { count: Math.min( PAGE_SIZE, pkg.remaining ) } )}
									</button>
									<span>{t( 'showing', {
										shown : pkg.visiblePackages.length,
										total : pkg.packages.length,
									} )}</span>
								</div>
							{/if}
						{:else}
							<div class="alert">
								{t( 'noDepsMatch' )} <strong>{pkg.filter}</strong>. {t( 'tryAnotherFilter' )}
							</div>
						{/if}
					</div>
				{:else}
					<div class="deps-empty">
						<strong>{t( 'noDependenciesTitle' )}</strong>
						<p>{t( 'noDependenciesDesc' )}</p>
					</div>
				{/if}
			</section>
		{/if}
	{/if}
</div>
