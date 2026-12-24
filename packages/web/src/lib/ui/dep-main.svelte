<script lang="ts">

	import type { PkgData } from '#appstate'

	import {
		CUBE_ICON,
		LAYERS_ICON,
		PACKAGE_ICON,
		WEIGHT_ICON,
	} from '#icons'
	import { t } from '#settings'
	import { roundToTwoDecimals } from '#utils'

	let { data }: { data: PkgData } = $props()

	const main    = $derived( data.main )
	const mainPct = $derived( data.size > 0 ? ( main.unpackedSize / data.size ) * 100 : 0 )

</script>

<div class="cards">
	<div class="stat-card stat-card--featured">
		<div class="stat-card--top">
			<span class="stat-card--icon"><span class={WEIGHT_ICON}></span></span>
			<span class="stat-card--label">{t( 'statTotalSize' )}</span>
		</div>
		<p class="stat-card--value">
			{roundToTwoDecimals( data.sizeMB )}<span class="stat-card--unit">MB</span>
		</p>
		<p class="stat-card--sub">
			{t( 'statTreeSize', { size: roundToTwoDecimals( data.sizeKB ) } )}
		</p>
	</div>

	<div class="stat-card">
		<div class="stat-card--top">
			<span class="stat-card--icon"><span class={PACKAGE_ICON}></span></span>
			<span class="stat-card--label">{t( 'statUnpackedPackage' )}</span>
		</div>
		<p class="stat-card--value">
			{roundToTwoDecimals( main.unpackedSizeMB )}<span class="stat-card--unit">MB</span>
		</p>
		<p class="stat-card--sub">
			{t( 'statTreeShare', {
				size    : roundToTwoDecimals( main.unpackedSizeKB ),
				percent : roundToTwoDecimals( mainPct ),
			} )}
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
			<span class="stat-card--label">{t( 'statPackagesInstalled' )}</span>
		</div>
		<p class="stat-card--value">{data.packageNum}</p>
		<p class="stat-card--sub">
			{data.packageNum === 1
				? t( 'statNoDeps' )
				: t( 'statDepsInstalled', { count: data.packageNum - 1 } )}
		</p>
	</div>

	<div class="stat-card">
		<div class="stat-card--top">
			<span class="stat-card--icon"><span class={CUBE_ICON}></span></span>
			<span class="stat-card--label">{t( 'statModuleType' )}</span>
		</div>
		<p class="stat-card--value stat-card--value-text">
			{main.isESM ? 'ESM' : main.isCommonJS ? 'CommonJS' : t( 'moduleUnknown' )}
		</p>
		<p class="stat-card--sub">
			{main.types ? t( 'statTypesIncluded' ) : t( 'statNoTypes' )}
		</p>
	</div>
</div>
