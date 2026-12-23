<script lang="ts">

	let {
		href,
		label,
		icon,
		target = '_blank',
	}: {
		href    : string
		label   : string
		icon    : string
		target? : '_blank' | '_self'
	} = $props()

</script>

<a
	class={[ 'tooltip tooltip--top', 'icon-link' ]}
	aria-label={label}
	{href}
	rel="noopener noreferrer"
	{target}
	title={label}
>
	<span class={icon}></span>
</a>
