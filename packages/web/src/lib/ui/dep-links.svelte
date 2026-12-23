<script lang="ts">

	import type { PkgInfo } from '#appstate'

	import {
		DONATE_ICON,
		GITHUB_ICON,
		NPM_ICON,
		PACKAGE_ICON,
		SEGURITY_ICON,
		WEB_ICON,
	} from '#icons'
	import { t } from '#settings'
	import { DepLink } from '#ui'

	let { pkg }: { pkg: PkgInfo } = $props()

	const socketUrl = $derived(
		`https://socket.dev/npm/package/${pkg.name.split( '/' ).map( encodeURIComponent ).join( '/' )}`,
	)

</script>

<div class="dep-links">
	<DepLink
		href={pkg.url.npm}
		icon={NPM_ICON}
		label={t( 'viewOnNpm' )}
	/>
	{#if pkg.url.unpkg}
		<DepLink
			href={pkg.url.unpkg}
			icon={PACKAGE_ICON}
			label={t( 'unpkgCdn' )}
		/>
	{/if}
	{#if pkg.url.repository}
		<DepLink
			href={pkg.url.repository}
			icon={GITHUB_ICON}
			label={t( 'repository' )}
		/>
	{/if}
	{#if pkg.url.homepage}
		<DepLink
			href={pkg.url.homepage}
			icon={WEB_ICON}
			label={t( 'homepage' )}
		/>
	{/if}
	{#if pkg.url.funding}
		<DepLink
			href={pkg.url.funding}
			icon={DONATE_ICON}
			label={t( 'sponsor' )}
		/>
	{/if}
	<DepLink
		href={socketUrl}
		icon={SEGURITY_ICON}
		label={t( 'securityReport' )}
	/>
</div>
