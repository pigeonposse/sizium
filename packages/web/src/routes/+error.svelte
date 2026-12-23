<script lang="ts">

	import { goto } from '$app/navigation'
	import { page } from '$app/state'

	import { ALERT_ICON } from '#icons'
	import { t } from '#settings'

	const title = $derived(
		page.status === 404 ? t( 'errorNotFound' ) : t( 'errorGeneric' ),
	)

</script>

<div class="error-page">
	<div class="error-page--icon"><span class={ALERT_ICON}></span></div>
	<p class="error-page--code">{page.status}</p>
	<h1>{title}</h1>
	<p class="error-page--desc">
		{page.error?.message || t( 'errorPageDescription' )}
	</p>
	<button
		class="button button--primary"
		onclick={() => goto( '/' )}
		type="button"
	>
		{t( 'errorGoHome' )}
	</button>
</div>
