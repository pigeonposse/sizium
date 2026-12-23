<script lang="ts">

	import type { BadgeContentProps } from './types'

	let {
		children,
		class: Klass,
		type = 'primary',
		link,
		...rest
	}: BadgeContentProps = $props()

	const classes = $derived( [
		'badge',
		`badge--${type}`,
		Klass,
	] )

</script>

{#if link}
	<a
		class={classes}
		{...rest}
		{...link}
	>
		{@render children?.()}
	</a>
{:else}
	<span
		class={classes}
		{...rest}
	>
		{@render children?.()}
	</span>
{/if}
