<script lang="ts">

	import type { HTMLInputAttributes } from 'svelte/elements'

	import {
		CLEAR_ICON,
		SEARCH_ICON,
	} from '#icons'
	import { t } from '#settings'

	let {
		value = $bindable( '' ),
		size = 'medium',
		id,
		class: Klass,
		loading = false,
		onclear,
		...rest
	}: Omit<HTMLInputAttributes, 'size'> & {
		value        : string
		placeholder? : string
		size?        : 'medium' | 'small' | 'large'
		id           : string
		loading?     : boolean
		onclear?     : () => void
	} = $props()

	let input: HTMLInputElement | undefined = $state()

</script>

<div
	class={[
		'search',
		`search--${size}`,
		Klass,
	]}
>
	<span
		class={[ 'search-icon', loading ? 'search-icon--loading' : SEARCH_ICON ]}
		aria-hidden="true"
	></span>
	<input
		bind:this={input}
		{id}
		class="search-input"
		autocapitalize="off"
		autocomplete="off"
		spellcheck="false"
		type="search"
		bind:value
		{...rest}
	/>
	{#if value}
		<button
			class="search-clear"
			aria-label={t( 'clearSearch' )}
			onclick={() => {

				value = ''
				onclear?.()
				input?.focus()

			}}
			type="button"
		>
			<span class={CLEAR_ICON}></span>
		</button>
	{/if}
</div>
