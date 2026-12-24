<script lang="ts">

	import { browser } from '$app/env'
	import { page } from '$app/state'

	import type { LocalPackageFile } from '#files'

	import { userState } from '#appstate'
	import { Search } from '#components'
	import {
		getDroppedPackageFiles,
		getFolderPackageFiles,
		getJsonFiles,
		pickProjectFolderFiles,
		readLocalFiles,
		supportsDirectoryPicker,
	} from '#files'
	import {
		ALERT_ICON,
		CLEAR_ICON,
		FOLDER_ICON,
		INSPECT_ICON,
		UPLOAD_ICON,
	} from '#icons'
	import { t } from '#settings'
	import { normalizeQuery } from '#utils'

	const pkg = userState.package

	let fileInput : HTMLInputElement | undefined       = $state()
	let folderInput : HTMLInputElement | undefined     = $state()
	let conflictDialog : HTMLDialogElement | undefined = $state()
	let isDragging                                     = $state( false )
	let dropError : string | undefined                 = $state( undefined )
	let dragDepth                                      = 0

	$effect( () => {

		if ( !pkg.localConflict ) {

			if ( conflictDialog?.open ) conflictDialog.close()
			return

		}

		if ( conflictDialog && !conflictDialog.open ) conflictDialog.showModal()

	} )

	/**
	 * Sync state with the current URL on mount and on every navigation.
	 * This makes back/forward and direct links refresh search results.
	 */
	$effect( () => {

		// Track the URL so the effect reruns on page navigation.
		void page.url.href
		if ( !browser ) return
		void pkg.syncFromUrl()

	} )

	// Enable directory selection on the hidden folder input.
	$effect( () => {

		if ( !folderInput ) return
		folderInput.setAttribute( 'webkitdirectory', '' )
		folderInput.setAttribute( 'directory', '' )

	} )

	// Live search while typing or deleting in the search box.
	$effect( () => {

		if ( !browser ) return
		const value  = normalizeQuery( pkg.query )
		const active = pkg.activeQuery

		if ( !value ) {

			if ( active ) pkg.clear()
			return

		}
		if ( value.length < 2 || value === active ) return

		const timer = setTimeout( () => {

			if ( normalizeQuery( pkg.query ) === value && pkg.activeQuery !== value )
				void pkg.search( { push: true } )

		}, 450 )
		return () => clearTimeout( timer )

	} )

	// Persist filter and sort changes in the URL (debounced for typing).
	$effect( () => {

		if ( !browser ) return
		const isFilter = pkg.filter.trim().length > 0
		const timer    = setTimeout( () => pkg.updateFilterSortURL(), isFilter ? 180 : 0 )
		void pkg.sortBy
		return () => clearTimeout( timer )

	} )

	// Reset pagination whenever results, filter or sort order change.
	$effect( () => {

		void pkg.data
		pkg.resetVisible()

	} )

	// Keyboard shortcuts: "/" or Cmd/Ctrl+K focus the main search.
	$effect( () => {

		if ( !browser ) return

		const onKeyDown = ( event: KeyboardEvent ) => {

			const target   = event.target as HTMLElement | null
			const isTyping = target && (
				target.tagName === 'INPUT'
				|| target.tagName === 'TEXTAREA'
				|| target.tagName === 'SELECT'
				|| target.isContentEditable
			)

			if ( ( event.key === '/' && !isTyping ) || ( ( event.metaKey || event.ctrlKey ) && event.key.toLowerCase() === 'k' ) ) {

				event.preventDefault()
				document.getElementById( pkg.ID.search )?.focus()

			}

		}

		window.addEventListener( 'keydown', onKeyDown )
		return () => window.removeEventListener( 'keydown', onKeyDown )

	} )

	const submit = async ( event: SubmitEvent ) => {

		event.preventDefault()
		if ( !pkg.query.trim() || pkg.loading ) return
		await pkg.search( { push: true } )

	}

	const loadLocalFiles = async ( localFiles: LocalPackageFile[] ) => {

		dropError = undefined

		try {

			await pkg.addLocalFiles( localFiles )

		}
		catch ( error ) {

			dropError = error instanceof Error ? error.message : t( 'errorLocalLoadDefault' )

		}

	}

	const handleFileChange = async ( event: Event ) => {

		const input = event.currentTarget as HTMLInputElement
		const files = getJsonFiles( Array.from( input.files || [] ) )

		if ( !files.length ) {

			dropError   = t( 'errorChooseJson' )
			input.value = ''
			return

		}

		await loadLocalFiles( await readLocalFiles( files ) )
		input.value = ''

	}

	const handleFolderChange = async ( event: Event ) => {

		const input = event.currentTarget as HTMLInputElement
		const files = getFolderPackageFiles( Array.from( input.files || [] ) )

		if ( !files.length ) {

			dropError   = t( 'errorNoPackageJson' )
			input.value = ''
			return

		}

		await loadLocalFiles( await readLocalFiles( files ) )
		input.value = ''

	}

	const openFolderPicker = async () => {

		dropError = undefined

		if ( !supportsDirectoryPicker() ) {

			folderInput?.click()
			return

		}

		try {

			const files = await pickProjectFolderFiles()

			if ( files === undefined ) return
			if ( !files.length ) {

				dropError = t( 'errorNoPackageJson' )
				return

			}

			await loadLocalFiles( await readLocalFiles( files ) )

		}
		catch ( error ) {

			dropError = error instanceof Error ? error.message : t( 'errorReadFolder' )

		}

	}

	const hasDraggedFiles = ( event: DragEvent ) => {

		return Array.from( event.dataTransfer?.types || [] ).includes( 'Files' )

	}

	const onDragEnter = ( event: DragEvent ) => {

		if ( !hasDraggedFiles( event ) ) return
		event.preventDefault()
		dragDepth++
		isDragging = true

	}

	const onDragOver = ( event: DragEvent ) => {

		if ( !hasDraggedFiles( event ) ) return
		event.preventDefault()
		if ( event.dataTransfer ) event.dataTransfer.dropEffect = 'copy'

	}

	const onDragLeave = ( event: DragEvent ) => {

		if ( !hasDraggedFiles( event ) ) return
		dragDepth = Math.max( 0, dragDepth - 1 )
		if ( dragDepth === 0 ) isDragging = false

	}

	const onDrop = async ( event: DragEvent ) => {

		if ( !hasDraggedFiles( event ) ) return
		event.preventDefault()
		dragDepth  = 0
		isDragging = false

		const dropped = await getDroppedPackageFiles( event.dataTransfer )

		if ( !dropped.length ) {

			dropError = t( 'errorDropHint' )
			return

		}

		await loadLocalFiles( await readLocalFiles( dropped ) )

	}

</script>

<div class="finder">
	<form
		class="search-form"
		onsubmit={submit}
		role="search"
	>
		<label
			class="sr-only"
			for={pkg.ID.search}
		>{t( 'searchLabel' )}</label>
		<Search
			id={pkg.ID.search}
			name={pkg.ID.search}
			loading={pkg.loading}
			placeholder={t( 'searchPlaceholder' )}
			size="large"
			bind:value={pkg.query}
		/>
		<button
			class="button button--primary search-submit"
			disabled={pkg.loading || !pkg.query.trim()}
			type="submit"
		>
			{#if pkg.loading}
				<span
					class="spinner"
					aria-hidden="true"
				></span>
			{:else}
				<span class={INSPECT_ICON}></span>
			{/if}
			{t( 'inspect' )}
		</button>
	</form>

	<section
		class={[ 'dropzone', isDragging && 'dropzone--active' ]}
		aria-label={t( 'dropzoneAria' )}
		ondragenter={onDragEnter}
		ondragleave={onDragLeave}
		ondragover={onDragOver}
		ondrop={onDrop}
	>
		<input
			bind:this={fileInput}
			class="dropzone--input"
			accept=".json,application/json"
			multiple
			onchange={handleFileChange}
			type="file"
		/>
		<input
			bind:this={folderInput}
			class="dropzone--input"
			multiple
			onchange={handleFolderChange}
			type="file"
		/>
		<div class="dropzone--icon">
			<span class={UPLOAD_ICON}></span>
		</div>
		<div class="dropzone--text">
			<strong>{t( 'dropzoneTitle' )}</strong>
			<span>{t( 'dropzoneFilesStay' )}</span>
		</div>
		<div class="dropzone--actions">
			<button
				class="button button--ghost button--compact"
				onclick={() => fileInput?.click()}
				type="button"
			>
				<span class={UPLOAD_ICON}></span>
				{t( 'choosePackageJson' )}
			</button>
			<button
				class="button button--ghost button--compact"
				onclick={openFolderPicker}
				type="button"
			>
				<span class={FOLDER_ICON}></span>
				{t( 'chooseFolder' )}
			</button>
		</div>
	</section>

	<div class="search-hints">
		<span>{t( 'hintCompareWith' )} <kbd>,</kbd></span>
		<span>·</span>
		<span><kbd>/</kbd> {t( 'hintOr' )} <kbd>⌘K</kbd> {t( 'hintFocus' )}</span>
	</div>

	{#if dropError}
		<div
			class="alert alert--error dropzone--alert"
			role="alert"
		>
			<span class={ALERT_ICON}></span>
			<div>
				<strong>{t( 'errorLocalLoadTitle' )}</strong>
				<p>{dropError}</p>
			</div>
		</div>
	{/if}
</div>

<dialog
	bind:this={conflictDialog}
	class="modal"
	aria-labelledby="local-conflict-title"
	oncancel={event => {

		event.preventDefault()
		void pkg.resolveLocalConflict( false )

	}}
	onclick={event => {

		if ( event.target === conflictDialog ) void pkg.resolveLocalConflict( false )

	}}
>
	<div class="modal--panel">
		<header class="modal--head">
			<div class="modal--heading">
				<span class="modal--eyebrow"><span class={ALERT_ICON}></span>{t( 'dropzoneLocalFile' )}</span>
				<h2 id="local-conflict-title">{t( 'conflictTitle' )}</h2>
				<p>{t( 'conflictDesc' )}</p>
			</div>
			<button
				class="icon-link modal--close"
				aria-label={t( 'close' )}
				onclick={() => void pkg.resolveLocalConflict( false )}
				title={t( 'close' )}
				type="button"
			>
				<span class={CLEAR_ICON}></span>
			</button>
		</header>
		<div class="modal--body">
			<ul class="conflict-list">
				{#each pkg.localConflict?.items || [] as item ( `${item.token}-${item.incomingLabel}` )}
					<li class="conflict-item">
						<div class="conflict-item--pkg">
							<strong>{item.id}</strong>
							<span>v{item.version}</span>
						</div>
						<div class="conflict-item--path">
							<span>{t( 'conflictLoaded' )}:</span>
							<code>{item.existingLabel}</code>
						</div>
						<div class="conflict-item--path">
							<span>{t( 'conflictNew' )}:</span>
							<code>{item.incomingLabel}</code>
						</div>
					</li>
				{/each}
			</ul>
			<div class="modal--actions">
				<button
					class="button button--ghost"
					onclick={() => void pkg.resolveLocalConflict( false )}
					type="button"
				>{t( 'conflictKeep' )}</button>
				<button
					class="button button--primary"
					onclick={() => void pkg.resolveLocalConflict( true )}
					type="button"
				>{t( 'conflictOverwrite' )}</button>
			</div>
		</div>
	</div>
</dialog>
