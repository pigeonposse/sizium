<script lang="ts">

	import type { PkgInfo } from '#appstate'

	import {
		CODE_ICON,
		INFO_ICON,
	} from '#icons'
	import { t } from '#settings'

	let { data }: { data: NonNullable<PkgInfo['lifeCycleScripts']> } = $props()

</script>

<div class="lifecycle">
	<div class="lifecycle--section">
		<h4 class="lifecycle--title">
			<span class={INFO_ICON}></span>
			{t( 'lifecycleTitle' )}
		</h4>
		<p class="lifecycle--desc">
			{t( 'lifecycleDesc' )}
		</p>
	</div>
	<div class="lifecycle--section">
		<h4 class="lifecycle--title">
			<span class={CODE_ICON}></span>
			{t( 'scripts' )}
		</h4>
		<div class="lifecycle--code">
			{#each Object.entries( data ) as [ name, script ]}
				<p>
					<b>{name}</b>
					<span>{script}</span>
				</p>
			{/each}
		</div>
	</div>
</div>
