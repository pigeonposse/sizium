<script lang="ts">

	import {
		type PkgData,
		type PkgInfo,
		userState,
	} from '#appstate'
	import {
		Badge,
		Popover,
	} from '#components'
	import {
		DOWNLOAD_ICON,
		INSPECT_ICON,
	} from '#icons'
	import { t } from '#settings'
	import {
		DepLifeCycleScripts,
		DepLink,
		DepLinks,
	} from '#ui'
	import { roundToTwoDecimals } from '#utils'

	type Dependence = PkgInfo | {
		name     : string
		version? : string
	}
	type Deps = Dependence[]

	type Props = {
		pkg            : PkgInfo
		data           : PkgData
		highlightedId? : string
		onNavigate?    : ( _id: string ) => void
	}

	let {
		pkg,
		data,
		highlightedId,
		onNavigate,
	}: Props = $props()

	const getID = ( name: string, version?: string ) =>
		version ? name + '@' + version : name

	const findByName = ( name: string, version?: string ) => {

		return data.packages.find( item => item.name === name && version && item.version === version )
			|| data.packages.find( item => item.name === name )

	}

	const findById = ( id: string ) => {

		return data.packages.find( item => item.id === id )

	}

	const dependencies: Deps | undefined = $derived( ( !pkg.dependencies
		? undefined
		: Object.entries( pkg.dependencies ).map( ( [ name, version ] ) => findByName( name, version ) || {
			name,
			version,
		} ) ) )

	const installedBy: Deps | undefined = $derived( ( !pkg.installedBy?.length
		? undefined
		: pkg.installedBy.map( id => {

			const found = findById( id )
			if ( found ) return found

			const at = id.lastIndexOf( '@' )
			if ( at > 0 ) {

				const name    = id.slice( 0, at )
				const version = id.slice( at + 1 )
				return findByName( name, version ) || {
					name,
					version,
				}

			}

			return { name: id }

		} ) ) )

	const share             = $derived( data.size > 0 ? Math.min( ( pkg.unpackedSize / data.size ) * 100, 100 ) : 0 )
	const depsSize          = $derived( dependencies?.reduce( ( acc, dep ) => acc + ( 'unpackedSizeMB' in dep ? dep.unpackedSizeMB : 0 ), 0 ) || 0 )
	const activeHighlightId = $derived( highlightedId ?? userState.package.highlightedId )

	const goTo = ( id: string ) => {

		if ( onNavigate ) {

			onNavigate( id )
			return

		}

		void userState.package.goToPackage( id )

	}

</script>

{#snippet deplink( value: Dependence )}
	<a
		class="deplink"
		href={`#${getID( value.name, value.version )}`}
		onclick={event => {

			event.preventDefault()
			const link = event.currentTarget as HTMLElement
			link.blur()
			goTo( getID( value.name, value.version ) )

		}}
	>
		<b>{getID( value.name, value.version )}</b>
		<span>{'unpackedSizeKB' in value ? `${roundToTwoDecimals( value.unpackedSizeKB )} KB` : ''}</span>
	</a>
{/snippet}

<article class={[ 'dep-card', activeHighlightId === pkg.id && 'dep-card--highlighted' ]}>
	<div class="dep-card--content">
		<div class="dep-card--body">
			<div class="dep-card--size">
				<span class="dep-card--pct">{roundToTwoDecimals( share )}%</span>
				<span class="dep-card--sizevalue">
					{roundToTwoDecimals( pkg.unpackedSizeMB )} MB
					<i>({roundToTwoDecimals( pkg.unpackedSizeKB )} KB)</i>
				</span>
			</div>

			<div
				class="dep-card--sizebar"
				aria-hidden="true"
			>
				<span style={`width: ${Math.max( share, 1 )}%`}></span>
			</div>

			<div class="dep-card--heading">
				<h3
					id={pkg.id}
					class="dep-card--name"
				>
					<a
						href={pkg.url.npm}
						rel="noopener noreferrer"
						target="_blank"
					>
						{pkg.name}
					</a>
					<span class="dep-card--version">v{pkg.version}</span>
				</h3>
				{#if pkg.author?.name && pkg.author?.url}
					<Badge
						class="tooltip tooltip--top"
						link={{
							'href'       : pkg.author.url,
							'target'     : '_blank',
							'rel'        : 'noopener noreferrer',
							'aria-label' : t( 'authorLabel', { name: pkg.author.name } ),
						}}
					>
						{t( 'byAuthor' )} <b>{pkg.author.name}</b>
					</Badge>
				{/if}
				{#if pkg.license}
					<Badge
						class="tooltip tooltip--top"
						aria-label={t( 'license' )}
					>{pkg.license}</Badge>
				{/if}
			</div>

			{#if pkg.description}
				<p class="dep-card--description">{pkg.description}</p>
			{/if}

			<div class="dep-card--meta">
				<Popover.Root class="info">
					<span class="title">{t( 'installedBy' )}</span>
					<span class="value">{installedBy?.length || 0}</span>
					{#if installedBy?.length}
						<Popover.Content>
							{#each installedBy as value}
								{@render deplink( value )}
							{/each}
						</Popover.Content>
					{/if}
				</Popover.Root>

				<Popover.Root class="info">
					<span class="title">{t( 'dependencies' )}</span>
					<span class="value">
						{Object.keys( pkg.dependencies || {} ).length}
						{#if dependencies?.length}
							<i>({roundToTwoDecimals( depsSize )} MB)</i>
						{/if}
					</span>
					{#if dependencies?.length}
						<Popover.Content>
							{#each dependencies as value}
								{@render deplink( value )}
							{/each}
						</Popover.Content>
					{/if}
				</Popover.Root>

				{#if pkg.level > 0}
					<div class="info">
						<span class="title">{t( 'level' )}</span>
						<span class="value">{pkg.level}</span>
					</div>
				{/if}
			</div>
		</div>

	</div>

	<div class="dep-card--footer">
		<div class="dep-card--badges">
			{#if pkg.isESM}
				<Popover.Root>
					<Badge type="tertiary">ESM</Badge>
					<Popover.Content>
						<p>{t( 'esmDesc' )}</p>
					</Popover.Content>
				</Popover.Root>
			{/if}
			{#if pkg.isCommonJS}
				<Popover.Root>
					<Badge type="tertiary">CommonJS</Badge>
					<Popover.Content>
						<p>{t( 'commonjsDesc' )}</p>
					</Popover.Content>
				</Popover.Root>
			{/if}
			{#if pkg.types}
				<Popover.Root>
					<Badge type="tertiary">{t( 'types' )}</Badge>
					<Popover.Content>
						<p>{t( 'typesDesc' )}</p>
					</Popover.Content>
				</Popover.Root>
			{/if}
			{#if pkg.lifeCycleScripts && Object.keys( pkg.lifeCycleScripts ).includes( 'install' )}
				<Popover.Root>
					<Badge type="warning">{t( 'installScripts' )}</Badge>
					<Popover.Content>
						<DepLifeCycleScripts data={pkg.lifeCycleScripts} />
					</Popover.Content>
				</Popover.Root>
			{/if}
		</div>
		<div class="dep-card--actions">
			<DepLinks {pkg} />
			<button
				class="icon-link download-button tooltip tooltip--top"
				aria-label={t( 'downloadPackageJson' )}
				onclick={() => userState.package.downloadPackageJSON( pkg, data )}
				title={t( 'downloadPackageJson' )}
				type="button"
			>
				<span class={DOWNLOAD_ICON}></span>
			</button>
			<DepLink
				href={`/?${userState.package.ID.search}=${encodeURIComponent( getID( pkg.name, pkg.version ) )}`}
				icon={INSPECT_ICON}
				label={t( 'inspect' )}
				target="_self"
			/>
		</div>
	</div>
</article>
