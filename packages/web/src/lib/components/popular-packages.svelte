<script lang="ts">

	import { onMount } from 'svelte'

	import { userState } from '#appstate'
	import { t } from '#settings'

	const pkg = userState.package

	const FAMOUS_PACKAGES = [
		'react',
		'vue',
		'next',
		'express',
		'axios',
		'lodash',
		'chalk',
		'vite',
		'typescript',
		'zod',
		'prettier',
		'eslint',
		'webpack',
		'tailwindcss',
		'svelte',
		'fastify',
		'hono',
		'date-fns',
		'dotenv',
		'commander',
	]

	const ORG_PACKAGES = [
		'clippium',
		'backan',
		'binarium',
		'@dovenv/core',
		'@dovenv/theme-pigeonposse',
		'@sizium/core',
		'@sizium/cli',
		'@sizium/api',
		'@clippium/updater',
		'@backan/core',
	]

	const DEFAULT_FEATURED = [
		'react',
		'vite',
		'chalk',
		'clippium',
		'@dovenv/core',
		'binarium',
	]

	const shuffle = <T>( items: readonly T[] ) => {

		const list = [ ...items ]
		for ( let i = list.length - 1; i > 0; i-- ) {

			const j = Math.floor( Math.random() * ( i + 1 ) )
			;[ list[i], list[j] ] = [ list[j], list[i] ]

		}
		return list

	}

	const createFeaturedPackages = () => shuffle( [ ...shuffle( FAMOUS_PACKAGES ).slice( 0, 3 ), ...shuffle( ORG_PACKAGES ).slice( 0, 3 ) ] )

	let featuredPackages = $state( [ ...DEFAULT_FEATURED ] )

	onMount( () => {

		featuredPackages = createFeaturedPackages()

	} )

	const quickSearch = async ( name: string ) => {

		if ( pkg.loading ) return
		pkg.query = name
		await pkg.search( { push: true } )

	}

</script>

<section
	class="popular-packages"
	aria-labelledby="popular-packages-title"
>
	<div class="quick-picks">
		<span
			id="popular-packages-title"
			class="quick-picks--label"
		>{t( 'popularPackages' )}</span>
		<div class="quick-picks--items">
			{#each featuredPackages as name ( name )}
				<button
					class="chip"
					disabled={pkg.loading}
					onclick={() => quickSearch( name )}
					type="button"
				>
					{name}
				</button>
			{/each}
		</div>
	</div>
</section>
