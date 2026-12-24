<script lang="ts">

	import {
		onMount,
		tick,
	} from 'svelte'

	let tooltip: HTMLDivElement | undefined = $state()
	let label                               = $state( '' )
	let visible                             = $state( false )
	let positionStyle                       = $state( '' )
	let active: Element | null              = null

	const findTooltip = ( target: EventTarget | null ): Element | null => {

		if ( !( target instanceof Element ) ) return null
		return target.closest( '.tooltip[aria-label]' )

	}

	const hide = () => {

		visible = false
		active  = null

	}

	const place = () => {

		if ( !tooltip || !active ) return
		const anchor = active.getBoundingClientRect()
		if ( anchor.width === 0 && anchor.height === 0 ) {

			hide()
			return

		}
		const box     = tooltip.getBoundingClientRect()
		const pad     = 8
		const gap     = 6
		const fitsTop = anchor.top - box.height - gap >= pad
		let top       = fitsTop ? anchor.top - box.height - gap : anchor.bottom + gap
		top           = Math.min( Math.max( top, pad ), Math.max( pad, window.innerHeight - box.height - pad ) )
		const left    = Math.min(
			Math.max( anchor.left + anchor.width / 2 - box.width / 2, pad ),
			Math.max( pad, window.innerWidth - box.width - pad ),
		)
		positionStyle = `left:${Math.round( left )}px;top:${Math.round( top )}px`

	}

	const show = async ( target: Element ) => {

		const text = target.getAttribute( 'aria-label' )
		if ( !text ) return
		label  = text
		active = target
		await tick()
		place()
		visible = true

	}

	onMount( () => {

		const onPointerOver = ( event: PointerEvent ) => {

			if ( event.pointerType === 'touch' ) return
			const target = findTooltip( event.target )
			if ( target ) void show( target )

		}

		const onPointerOut = ( event: PointerEvent ) => {

			const target = findTooltip( event.target )
			if ( !target || target !== active ) return
			const related = event.relatedTarget as Node | null
			if ( related && target.contains( related ) ) return
			hide()

		}

		const onFocusIn = ( event: FocusEvent ) => {

			const target = findTooltip( event.target )
			if ( target ) void show( target )

		}

		const onFocusOut = ( event: FocusEvent ) => {

			if ( findTooltip( event.target ) ) hide()

		}

		const onPointerDown = ( event: PointerEvent ) => {

			const target = findTooltip( event.target )
			if ( target && event.pointerType === 'touch' ) {

				void show( target )
				return

			}

			hide()

		}

		document.addEventListener( 'pointerover', onPointerOver )
		document.addEventListener( 'pointerout', onPointerOut )
		document.addEventListener( 'focusin', onFocusIn )
		document.addEventListener( 'focusout', onFocusOut )
		document.addEventListener( 'pointerdown', onPointerDown )
		window.addEventListener( 'scroll', hide, true )
		window.addEventListener( 'resize', hide )

		return () => {

			document.removeEventListener( 'pointerover', onPointerOver )
			document.removeEventListener( 'pointerout', onPointerOut )
			document.removeEventListener( 'focusin', onFocusIn )
			document.removeEventListener( 'focusout', onFocusOut )
			document.removeEventListener( 'pointerdown', onPointerDown )
			window.removeEventListener( 'scroll', hide, true )
			window.removeEventListener( 'resize', hide )

		}

	} )

</script>

<div
	bind:this={tooltip}
	style={positionStyle}
	class={[ 'floating-tooltip', visible && 'floating-tooltip--visible' ]}
	role="tooltip"
>{label}</div>
