<script lang="ts">
	import type { PopoverProps } from './types'

	let {
		children,
		class: Klass,
		...rest
	}: PopoverProps = $props()

	let root: HTMLDivElement | undefined = $state()
	let open                             = $state( false )
	let closeTimer: ReturnType<typeof setTimeout> | undefined

	$effect( () => {

		if ( !open || !root ) return
		const panel  = root.closest( '.page-right' )
		const finder = root.closest( '.finder--results' )

		const position = () => {

			const content = root?.querySelector( '.popover--content' ) as HTMLElement | null
			if ( !root || !content ) return

			const pad               = 8
			const gap               = 8
			const panelBox          = panel?.getBoundingClientRect()
			const finderBox         = finder?.getBoundingClientRect()
			const viewport          = {
				top    : 0,
				left   : 0,
				right  : window.innerWidth,
				bottom : window.innerHeight,
			}
			const bounds            = {
				top    : Math.max( viewport.top, panelBox?.top ?? viewport.top, finderBox?.top ?? viewport.top ),
				left   : Math.max( viewport.left, panelBox?.left ?? viewport.left, finderBox?.left ?? viewport.left ),
				right  : Math.min( viewport.right, panelBox?.right ?? viewport.right, finderBox?.right ?? viewport.right ),
				bottom : Math.min( viewport.bottom, panelBox?.bottom ?? viewport.bottom, finderBox?.bottom ?? viewport.bottom ),
			}
			const bar               = panel?.querySelector( '.mobile-sheet-bar' )
			const barBox            = bar && getComputedStyle( bar ).display !== 'none' ? bar.getBoundingClientRect() : undefined
			const topBound          = Math.max( bounds.top + pad, barBox && barBox.height > 0 ? barBox.bottom + 4 : bounds.top + pad )
			const availableHeight   = Math.max( 96, Math.floor( bounds.bottom - topBound - pad ) )
			content.style.maxHeight = `${Math.min( 288, availableHeight )}px`

			const anchor = root.getBoundingClientRect()
			const width  = content.offsetWidth
			const height = content.offsetHeight

			let top = anchor.bottom + gap
			if ( top + height > bounds.bottom - pad ) {

				const above      = anchor.top - gap - height
				const spaceAbove = anchor.top - topBound
				const spaceBelow = bounds.bottom - pad - anchor.bottom
				if ( above >= topBound || spaceAbove > spaceBelow ) top = above

			}
			top = Math.min( Math.max( top, topBound ), Math.max( topBound, bounds.bottom - pad - height ) )

			let left = anchor.left
			if ( left + width > bounds.right - pad ) left = bounds.right - pad - width
			if ( left < bounds.left + pad ) left = bounds.left + pad

			content.style.left   = `${Math.round( left - anchor.left )}px`
			content.style.top    = `${Math.round( top - anchor.top )}px`
			content.style.right  = 'auto'
			content.style.bottom = 'auto'

		}

		position()
		const update = () => {

			position()

		}
		window.addEventListener( 'resize', update )
		panel?.addEventListener( 'scroll', update, { passive: true } )
		return () => {

			window.removeEventListener( 'resize', update )
			panel?.removeEventListener( 'scroll', update )

		}

	} )

	const cancelClose = () => {

		if ( closeTimer ) {

			clearTimeout( closeTimer )
			closeTimer = undefined

		}

	}

	const openPopover = () => {

		cancelClose()
		open = true

	}

	const scheduleClose = () => {

		cancelClose()
		closeTimer = setTimeout( () => {

			if ( root?.contains( document.activeElement ) ) return
			open = false

		}, 160 )

	}

	const closeImmediately = () => {

		cancelClose()
		open = false

	}

	const onFocusOut = ( event: FocusEvent ) => {

		const next = event.relatedTarget as Node | null
		if ( next && root?.contains( next ) ) return
		closeImmediately()

	}

	const onKeyDown = ( event: KeyboardEvent ) => {

		if ( event.key === 'Escape' && open ) {

			event.preventDefault()
			event.stopPropagation()
			root?.focus()
			closeImmediately()

		}
		else if ( ( event.key === 'Enter' || event.key === ' ' ) && event.target === root ) {

			event.preventDefault()
			open = !open

		}

	}

</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	bind:this={root}
	class={[
		'popover',
		Klass,
		open && 'popover--open',
	]}
	onfocusin={openPopover}
	onfocusout={onFocusOut}
	onkeydown={onKeyDown}
	onpointerenter={openPopover}
	onpointerleave={scheduleClose}
	role="group"
	tabindex="0"
	{...rest}
>
	{@render children?.()}
</div>
