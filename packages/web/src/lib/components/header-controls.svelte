<script lang="ts">

	import type {
		Language,
		Theme,
		TranslationKey,
	} from '#settings'

	import {
		BOOK_ICON,
		CHECK_ICON,
		CLEAR_ICON,
		CODE_ICON,
		DOCUMENTATION_ICON,
		DONATE_ICON,
		EXTERNAL_ICON,
		GITHUB_ICON,
		INFO_ICON,
		LANGUAGE_ICON,
		PACKAGE_ICON,
		SEGURITY_ICON,
		SETTINGS_ICON,
		TERMINAL_ICON,
		THEME_DARK_ICON,
		THEME_LIGHT_ICON,
		THEME_SYSTEM_ICON,
		WEB_ICON,
	} from '#icons'
	import {
		settings,
		t,
	} from '#settings'

	type DocsTab = 'project' | 'cli' | 'library' | 'community'

	let docsDialog : HTMLDialogElement | undefined     = $state()
	let settingsDialog : HTMLDialogElement | undefined = $state()
	let activeDocs : DocsTab                           = $state( 'project' )

	const docsTabs: {
		id       : DocsTab
		labelKey : TranslationKey
		icon     : string
	}[] = [
		{
			id       : 'project',
			labelKey : 'docsTabProject',
			icon     : BOOK_ICON,
		},
		{
			id       : 'cli',
			labelKey : 'docsTabCli',
			icon     : TERMINAL_ICON,
		},
		{
			id       : 'library',
			labelKey : 'docsTabLibrary',
			icon     : CODE_ICON,
		},
		{
			id       : 'community',
			labelKey : 'docsTabCommunity',
			icon     : GITHUB_ICON,
		},
	]

	const themeOptions: {
		id       : Theme
		labelKey : TranslationKey
		icon     : string
	}[] = [
		{
			id       : 'system',
			labelKey : 'themeSystem',
			icon     : THEME_SYSTEM_ICON,
		},
		{
			id       : 'light',
			labelKey : 'themeLight',
			icon     : THEME_LIGHT_ICON,
		},
		{
			id       : 'dark',
			labelKey : 'themeDark',
			icon     : THEME_DARK_ICON,
		},
	]

	const languageOptions: {
		id       : Language
		labelKey : TranslationKey
	}[] = [
		{
			id       : 'en',
			labelKey : 'languageEnglish',
		},
		{
			id       : 'es',
			labelKey : 'languageSpanish',
		},
	]

	const onDialogClick = ( event: MouseEvent, dialog: HTMLDialogElement | undefined ) => {

		if ( dialog && event.target === dialog ) dialog.close()

	}

	const projectLinks: {
		labelKey : TranslationKey
		href     : string
		icon     : string
	}[] = [
		{
			labelKey : 'repository',
			href     : MAIN_PKG.repository.url,
			icon     : GITHUB_ICON,
		},
		{
			labelKey : 'docsProjectIssues',
			href     : MAIN_PKG.bugs.url,
			icon     : INFO_ICON,
		},
		{
			labelKey : 'docsProjectOrganization',
			href     : MAIN_PKG.extra.collective.gh,
			icon     : GITHUB_ICON,
		},
		{
			labelKey : 'homepage',
			href     : MAIN_PKG.homepage,
			icon     : WEB_ICON,
		},
		{
			labelKey : 'documentation',
			href     : MAIN_PKG.extra.docsURL,
			icon     : DOCUMENTATION_ICON,
		},
		{
			labelKey : 'docsProjectContributing',
			href     : MAIN_PKG.extra.contributingURL,
			icon     : BOOK_ICON,
		},
		{
			labelKey : 'donate',
			href     : MAIN_PKG.funding.url,
			icon     : DONATE_ICON,
		},
		{
			labelKey : 'license',
			href     : MAIN_PKG.extra.licenseURL,
			icon     : SEGURITY_ICON,
		},
	]

	const author       = MAIN_PKG.author
	const contributors = ( MAIN_PKG.contributors ?? [] ).filter( contributor => contributor.name !== author.name )
	const displayUrl   = ( href: string ) => href.replace( /^mailto:|^https?:\/\//, '' )

	const onDocsTabKeyDown = ( event: KeyboardEvent, index: number ) => {

		const keys = [
			'ArrowRight',
			'ArrowLeft',
			'Home',
			'End',
		]
		if ( !keys.includes( event.key ) ) return
		event.preventDefault()

		let next = index
		if ( event.key === 'ArrowRight' ) next = ( index + 1 ) % docsTabs.length
		else if ( event.key === 'ArrowLeft' ) next = ( index - 1 + docsTabs.length ) % docsTabs.length
		else if ( event.key === 'Home' ) next = 0
		else if ( event.key === 'End' ) next = docsTabs.length - 1

		const tab  = docsTabs[next]
		activeDocs = tab.id
		document.getElementById( `docs-tab-${tab.id}` )?.focus()

	}

</script>

<div class="header-controls">
	<a
		class="header-action header-action--donate"
		href={MAIN_PKG.funding.url}
		rel="noopener noreferrer"
		target="_blank"
	>
		<span class={DONATE_ICON}></span>
		{t( 'donate' )}
	</a>
	<button
		class="header-action"
		aria-haspopup="dialog"
		onclick={() => docsDialog?.showModal()}
		type="button"
	>
		<span class={DOCUMENTATION_ICON}></span>
		{t( 'documentation' )}
	</button>
	<button
		class="header-action header-action--settings"
		aria-haspopup="dialog"
		aria-label={t( 'settings' )}
		onclick={() => settingsDialog?.showModal()}
		title={t( 'settings' )}
		type="button"
	>
		<span class={SETTINGS_ICON}></span>
		<span class="sr-only">{t( 'settings' )}</span>
	</button>
</div>

<dialog
	bind:this={docsDialog}
	class="modal modal--wide"
	aria-labelledby="docs-modal-title"
	onclick={event => onDialogClick( event, docsDialog )}
>
	<div class="modal--panel modal--panel-wide">
		<header class="modal--head">
			<div class="modal--heading">
				<span class="modal--eyebrow"><span class={BOOK_ICON}></span>{t( 'documentation' )}</span>
				<h2 id="docs-modal-title">{t( 'docsTitle' )}</h2>
				<p>{t( 'docsSubtitle' )}</p>
			</div>
			<button
				class="icon-link modal--close"
				aria-label={t( 'close' )}
				onclick={() => docsDialog?.close()}
				title={t( 'close' )}
				type="button"
			>
				<span class={CLEAR_ICON}></span>
			</button>
		</header>

		<div
			class="docs-tabs"
			aria-label={t( 'documentation' )}
			role="tablist"
		>
			{#each docsTabs as tab, index ( tab.id )}
				<button
					id={`docs-tab-${tab.id}`}
					class={[ 'docs-tab', activeDocs === tab.id && 'docs-tab--active' ]}
					aria-controls="docs-panel"
					aria-selected={activeDocs === tab.id}
					onclick={() => activeDocs = tab.id}
					onkeydown={event => onDocsTabKeyDown( event, index )}
					role="tab"
					tabindex={activeDocs === tab.id ? 0 : -1}
					type="button"
				>
					<span class={tab.icon}></span>
					{t( tab.labelKey )}
				</button>
			{/each}
		</div>

		<div
			id="docs-panel"
			class="modal--body docs-panel"
			aria-labelledby={`docs-tab-${activeDocs}`}
			role="tabpanel"
			tabindex="0"
		>
			{#if activeDocs === 'project'}
				<h3>{t( 'docsProjectHeading' )}</h3>
				<p>{t( 'docsProjectIntro' )}</p>
				<ul class="docs-list">
					<li>{t( 'docsProjectPoint1' )}</li>
					<li>{t( 'docsProjectPoint2' )}</li>
					<li>{t( 'docsProjectPoint3' )}</li>
					<li>{t( 'docsProjectPoint4' )}</li>
				</ul>
				<h4 class="docs-subheading">{t( 'docsProjectSearchTitle' )}</h4>
				<ul class="docs-list">
					<li>{t( 'docsProjectSearch1' )}</li>
					<li>{t( 'docsProjectSearch2' )}</li>
					<li>{t( 'docsProjectSearch3' )}</li>
				</ul>
				<a
					class="button button--ghost button--compact"
					href={MAIN_PKG.extra.docsURL}
					rel="noopener noreferrer"
					target="_blank"
				>
					{t( 'docsOpen' )}
					<span class={EXTERNAL_ICON}></span>
				</a>
			{:else if activeDocs === 'cli'}
				<h3>{t( 'docsCliHeading' )}</h3>
				<p>{t( 'docsCliIntro' )}</p>
				<div class="docs-code">
					<div class="docs-code--bar">
						<span class="docs-code--lang">bash</span>
					</div>
					<pre><code><span class="docs-code--prompt">$</span> <span class="tok-command">npx</span> <span class="tok-command">sizium</span> <span class="tok-flag">-i</span> <span class="tok-string">chalk</span>
<span class="docs-code--prompt">$</span> <span class="tok-command">npx</span> <span class="tok-command">sizium</span> <span class="tok-string">chalk</span><span class="tok-punct">,</span><span class="tok-string">react</span>
<span class="docs-code--prompt">$</span> <span class="tok-command">npx</span> <span class="tok-command">sizium</span> <span class="tok-flag">-i</span> <span class="tok-string">./</span></code></pre>
				</div>
				<p class="docs-note">{t( 'docsCliFlags' )}</p>
				<p class="docs-note">{t( 'docsCliHelp' )}</p>
				<a
					class="button button--ghost button--compact"
					href={`${MAIN_PKG.extra.docsURL}/guide/cli`}
					rel="noopener noreferrer"
					target="_blank"
				>
					{t( 'docsTabCli' )}
					<span class={EXTERNAL_ICON}></span>
				</a>
			{:else if activeDocs === 'library'}
				<h3>{t( 'docsLibraryHeading' )}</h3>
				<p>{t( 'docsLibraryIntro' )}</p>
				<div class="docs-code">
					<div class="docs-code--bar">
						<span class="docs-code--lang">bash</span>
					</div>
					<pre><code><span class="tok-command">npm</span> <span class="tok-command">install</span> <span class="tok-string">sizium</span></code></pre>
				</div>
				<div class="docs-code">
					<div class="docs-code--bar">
						<span class="docs-code--lang">typescript</span>
					</div>
					<pre><code><span class="tok-keyword">import</span> &#123; <span class="tok-type">Sizium</span> &#125; <span class="tok-keyword">from</span> <span class="tok-string">'sizium'</span>

<span class="tok-keyword">const</span> data = <span class="tok-keyword">await</span> <span class="tok-keyword">new</span> <span class="tok-type">Sizium</span>(<span class="tok-string">'chalk'</span>).<span class="tok-fn">get</span>()
console.<span class="tok-fn">log</span>(data.<span class="tok-prop">sizeMB</span>, <span class="tok-string">'MB'</span>)</code></pre>
				</div>
				<p class="docs-note">{t( 'docsLibraryMore' )}</p>
				<a
					class="button button--ghost button--compact"
					href={`${MAIN_PKG.extra.docsURL}/guide/lib`}
					rel="noopener noreferrer"
					target="_blank"
				>
					{t( 'docsTabLibrary' )}
					<span class={EXTERNAL_ICON}></span>
				</a>
			{:else if activeDocs === 'community'}
				<h3>{t( 'docsCommunityHeading' )}</h3>
				<p>{t( 'docsCommunityIntro' )}</p>
				<h4 class="docs-subheading">{t( 'docsProjectLinksTitle' )}</h4>
				<div class="docs-project-grid">
					{#each projectLinks as link ( link.href )}
						<a
							class="docs-link-card"
							href={link.href}
							rel="noopener noreferrer"
							target="_blank"
						>
							<span class="docs-link-card--icon"><span class={link.icon}></span></span>
							<span class="docs-link-card--body">
								<strong>{t( link.labelKey )}</strong>
								<span>{displayUrl( link.href )}</span>
							</span>
							<span class={[ EXTERNAL_ICON, 'docs-link-card--external' ]}></span>
						</a>
					{/each}
				</div>
				<h4 class="docs-subheading">{t( 'docsProjectTeamTitle' )}</h4>
				<div class="docs-team">
					<div class="docs-team--item">
						<span class="docs-link-card--icon"><span class={PACKAGE_ICON}></span></span>
						<div class="docs-team--info">
							<strong>
								<a
									href={author.url}
									rel="noopener noreferrer"
									target="_blank"
								>{author.name}</a>
								<span class="docs-team--role">{t( 'docsProjectAuthor' )}</span>
							</strong>
							{#if author.email}
								<a href={`mailto:${author.email}`}>{author.email}</a>
							{/if}
						</div>
					</div>
					{#each contributors as contributor ( contributor.name )}
						<div class="docs-team--item">
							<span class="docs-link-card--icon"><span class={PACKAGE_ICON}></span></span>
							<div class="docs-team--info">
								<strong>
									{#if contributor.url}
										<a
											href={contributor.url}
											rel="noopener noreferrer"
											target="_blank"
										>{contributor.name}</a>
									{:else}
										{contributor.name}
									{/if}
									<span class="docs-team--role">{t( 'docsProjectContributor' )}</span>
								</strong>
								{#if contributor.email}
									<a href={`mailto:${contributor.email}`}>{contributor.email}</a>
								{/if}
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</dialog>

<dialog
	bind:this={settingsDialog}
	class="modal"
	aria-labelledby="settings-modal-title"
	onclick={event => onDialogClick( event, settingsDialog )}
>
	<div class="modal--panel">
		<header class="modal--head">
			<div class="modal--heading">
				<span class="modal--eyebrow"><span class={SETTINGS_ICON}></span>{t( 'settings' )}</span>
				<h2 id="settings-modal-title">{t( 'settingsTitle' )}</h2>
				<p>{t( 'settingsSubtitle' )}</p>
			</div>
			<button
				class="icon-link modal--close"
				aria-label={t( 'close' )}
				onclick={() => settingsDialog?.close()}
				title={t( 'close' )}
				type="button"
			>
				<span class={CLEAR_ICON}></span>
			</button>
		</header>

		<div class="modal--body settings-panel">
			<fieldset class="settings-fieldset">
				<legend class="sr-only">{t( 'settingsTheme' )}</legend>
				<div
					class="settings-legend"
					aria-hidden="true"
				>
					<span class="settings-legend--icon"><span class={THEME_SYSTEM_ICON}></span></span>
					<span>
						<b>{t( 'settingsTheme' )}</b>
						<small>{t( 'settingsThemeDesc' )}</small>
					</span>
				</div>
				<div class="settings-options settings-options--three">
					{#each themeOptions as option ( option.id )}
						<label class={[ 'settings-option', settings.theme === option.id && 'settings-option--active' ]}>
							<input
								name="theme"
								class="sr-only"
								checked={settings.theme === option.id}
								onchange={() => settings.setTheme( option.id )}
								type="radio"
								value={option.id}
							/>
							<span class="settings-option--icon"><span class={option.icon}></span></span>
							<span class="settings-option--label">{t( option.labelKey )}</span>
							<span class="settings-option--check"><span class={CHECK_ICON}></span></span>
						</label>
					{/each}
				</div>
			</fieldset>

			<fieldset class="settings-fieldset">
				<legend class="sr-only">{t( 'settingsLanguage' )}</legend>
				<div
					class="settings-legend"
					aria-hidden="true"
				>
					<span class="settings-legend--icon"><span class={LANGUAGE_ICON}></span></span>
					<span>
						<b>{t( 'settingsLanguage' )}</b>
						<small>{t( 'settingsLanguageDesc' )}</small>
					</span>
				</div>
				<div class="settings-options settings-options--two">
					{#each languageOptions as option ( option.id )}
						<label class={[ 'settings-option', settings.language === option.id && 'settings-option--active' ]}>
							<input
								name="language"
								class="sr-only"
								checked={settings.language === option.id}
								onchange={() => settings.setLanguage( option.id )}
								type="radio"
								value={option.id}
							/>
							<span class="settings-option--label">{t( option.labelKey )}</span>
							<span class="settings-option--check"><span class={CHECK_ICON}></span></span>
						</label>
					{/each}
				</div>
			</fieldset>

			<p class="settings-note">
				<span class={PACKAGE_ICON}></span>
				{t( 'settingsSaved' )}
			</p>
		</div>
	</div>
</dialog>
