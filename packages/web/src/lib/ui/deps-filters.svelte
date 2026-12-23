<script lang="ts">

	import {
		SORT_DEFAULT,
		SORT_TEXT,
		type SortType,
	} from '#appstate'
	import { Search } from '#components'
	import {
		FILTER_ICON,
		SORT_ICON,
	} from '#icons'
	import {
		getSortLabel,
		t,
	} from '#settings'

	type Props = {
		filter?   : string
		sortBy?   : SortType
		idPrefix? : string
	}

	let {
		filter = $bindable( '' ),
		sortBy = $bindable( SORT_DEFAULT ),
		idPrefix = 'deps',
	}: Props = $props()

	const sortId   = $derived( `${idPrefix}-sort` )
	const filterId = $derived( `${idPrefix}-filter` )

</script>

<div class="deps-filters">
	<div class="deps-filters--field">
		<label
			class="deps-filters--label"
			for={sortId}
		>
			<span class={SORT_ICON}></span>
			{t( 'sortBy' )}
		</label>
		<select
			id={sortId}
			name={sortId}
			class="select"
			bind:value={sortBy}
		>
			{#each Object.keys( SORT_TEXT ) as id}
				<option value={id}>{getSortLabel( id )}</option>
			{/each}
		</select>
	</div>

	<div class="deps-filters--field deps-filters--search">
		<label
			class="deps-filters--label"
			for={filterId}
		>
			<span class={FILTER_ICON}></span>
			{t( 'filter' )}
		</label>
		<Search
			id={filterId}
			name={filterId}
			placeholder={t( 'filterPlaceholder' )}
			size="small"
			bind:value={filter}
		/>
	</div>
</div>
