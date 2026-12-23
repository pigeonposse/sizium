<script lang="ts">

	import type { PkgData } from '#appstate'

	import {
		CUBE_ICON,
		LAYERS_ICON,
		PACKAGE_ICON,
		WEIGHT_ICON,
	} from '#icons'
	import { roundToTwoDecimals } from '#utils'

	let { data }: { data: PkgData } = $props()

	const main    = $derived( data.main )
	const mainPct = $derived( data.size > 0 ? ( main.unpackedSize / data.size ) * 100 : 0 )

</script>

<div class="cards">
	<div class="stat-card stat-card--featured">
		<div class="stat-card--top">
			<span class="stat-card--icon"><span class={WEIGHT_ICON}></span></span>
			<span class="stat-card--label">Total size</span>
		</div>
		<p class="stat-card--value">
			{roundToTwoDecimals( data.sizeMB )}<span class="stat-card--unit">MB</span>
		</p>
		<p class="stat-card--sub">{roundToTwoDecimals( data.sizeKB )} KB in the full tree</p>
	</div>

	<div class="stat-card">
		<div class="stat-card--top">
			<span class="stat-card--icon"><span class={PACKAGE_ICON}></span></span>
			<span class="stat-card--label">Unpacked package</span>
		</div>
		<p class="stat-card--value">
			{roundToTwoDecimals( main.unpackedSizeMB )}<span class="stat-card--unit">MB</span>
		</p>
		<p class="stat-card--sub">
			{roundToTwoDecimals( main.unpackedSizeKB )} KB · {roundToTwoDecimals( mainPct )}% of tree
		</p>
		<div
			class="stat-card--bar"
			aria-hidden="true"
		>
			<span style={`width: ${Math.min( Math.max( mainPct, 1 ), 100 )}%`}></span>
		</div>
	</div>

	<div class="stat-card">
		<div class="stat-card--top">
			<span class="stat-card--icon"><span class={LAYERS_ICON}></span></span>
			<span class="stat-card--label">Packages installed</span>
		</div>
		<p class="stat-card--value">{data.packageNum}</p>
		<p class="stat-card--sub">
			{data.packageNum === 1 ? 'No dependencies installed' : `${data.packageNum - 1} dependencies installed`}
		</p>
	</div>

	<div class="stat-card">
		<div class="stat-card--top">
			<span class="stat-card--icon"><span class={CUBE_ICON}></span></span>
			<span class="stat-card--label">Module type</span>
		</div>
		<p class="stat-card--value stat-card--value-text">
			{main.isESM ? 'ESM' : main.isCommonJS ? 'CommonJS' : 'Unknown'}
		</p>
		<p class="stat-card--sub">
			{main.types ? 'TypeScript types included' : 'No bundled TypeScript types'}
		</p>
	</div>
</div>
