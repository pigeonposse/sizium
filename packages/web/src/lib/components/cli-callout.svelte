<script lang="ts">

	import { userState } from '#appstate'
	import {
		CHECK_ICON,
		CHEVRON_DOWN_ICON,
		COPY_ICON,
		TERMINAL_ICON,
	} from '#icons'
	import { t } from '#settings'

	const pkg = userState.package

	type Manager = {
		id       : string
		label    : string
		run      : string
		install? : string
		icon     : string
	}

	const managers: Manager[] = [
		{
			id    : 'npm',
			label : 'npm',
			run   : 'npx sizium',
			icon  : 'M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0zM5.13 5.323l13.837.019l-.009 13.836h-3.464l.01-10.382h-3.456L12.04 19.17H5.113z',
		},
		{
			id    : 'pnpm',
			label : 'pnpm',
			run   : 'pnpm dlx sizium',
			icon  : 'M0 0v7.5h7.5V0zm8.25 0v7.5h7.498V0zm8.25 0v7.5H24V0zM2 2h3.5v3.5H2zm8.25 0h3.498v3.5H10.25zm8.25 0H22v3.5h-3.5zM8.25 8.25v7.5h7.498v-7.5zm8.25 0v7.5H24v-7.5zm2 2H22v3.5h-3.5zM0 16.5V24h7.5v-7.5zm8.25 0V24h7.498v-7.5zm8.25 0V24H24v-7.5z',
		},
		{
			id    : 'yarn',
			label : 'yarn',
			run   : 'yarn dlx sizium',
			icon  : 'M12 0C5.375 0 0 5.375 0 12s5.375 12 12 12s12-5.375 12-12S18.625 0 12 0m.768 4.105c.183 0 .363.053.525.157c.125.083.287.185.755 1.154c.31-.088.468-.042.551-.019c.204.056.366.19.463.375c.477.917.542 2.553.334 3.605c-.241 1.232-.755 2.029-1.131 2.576c.324.329.778.899 1.117 1.825c.278.774.31 1.478.273 2.015a6 6 0 0 0 .602-.329c.593-.366 1.487-.917 2.553-.931c.714-.009 1.269.445 1.353 1.103a1.23 1.23 0 0 1-.945 1.362c-.649.158-.95.278-1.821.843c-1.232.797-2.539 1.242-3.012 1.39a1.7 1.7 0 0 1-.704.343c-.737.181-3.266.315-3.466.315h-.046c-.783 0-1.214-.241-1.45-.491c-.658.329-1.51.19-2.122-.134a1.08 1.08 0 0 1-.58-1.153a1.2 1.2 0 0 1-.153-.195c-.162-.25-.528-.936-.454-1.946c.056-.723.556-1.367.88-1.71a5.5 5.5 0 0 1 .408-2.256c.306-.727.885-1.348 1.32-1.737c-.32-.537-.644-1.367-.329-2.21c.227-.602.412-.936.82-1.08h-.005c.199-.074.389-.153.486-.259a3.42 3.42 0 0 1 2.298-1.103q.056-.138.125-.283c.31-.658.639-1.029 1.024-1.168a1 1 0 0 1 .328-.06zm.006.7c-.507.016-1.001 1.519-1.001 1.519s-1.27-.204-2.266.871c-.199.218-.468.334-.746.44c-.079.028-.176.023-.417.672c-.371.991.625 2.094.625 2.094s-1.186.839-1.626 1.881c-.486 1.144-.338 2.261-.338 2.261s-.843.732-.899 1.487c-.051.663.139 1.2.343 1.515c.227.343.51.176.51.176s-.561.653-.037.931c.477.25 1.283.394 1.71-.037c.31-.31.371-1.001.486-1.283c.028-.065.12.111.209.199c.097.093.264.195.264.195s-.755.324-.445 1.066c.102.246.468.403 1.066.398c.222-.005 2.664-.139 3.313-.296c.375-.088.505-.283.505-.283s1.566-.431 2.998-1.357c.917-.598 1.293-.76 2.034-.936c.612-.148.57-1.098-.241-1.084c-.839.009-1.575.44-2.196.825c-1.163.718-1.742.672-1.742.672l-.018-.032c-.079-.13.371-1.293-.134-2.678c-.547-1.515-1.413-1.881-1.344-1.997c.297-.5 1.038-1.297 1.334-2.78c.176-.899.13-2.377-.269-3.151c-.074-.144-.732.241-.732.241s-.616-1.371-.788-1.483a.27.27 0 0 0-.157-.046z',
		},
		{
			id    : 'bun',
			label : 'bun',
			run   : 'bunx sizium',
			icon  : 'M12 22.596c6.628 0 12-4.338 12-9.688c0-3.318-2.057-6.248-5.219-7.986c-1.286-.715-2.297-1.357-3.139-1.89C14.058 2.025 13.08 1.404 12 1.404c-1.097 0-2.334.785-3.966 1.821a50 50 0 0 1-2.816 1.697C2.057 6.66 0 9.59 0 12.908c0 5.35 5.372 9.687 12 9.687zM10.599 4.715c.334-.759.503-1.58.498-2.409c0-.145.202-.187.23-.029c.658 2.783-.902 4.162-2.057 4.624c-.124.048-.199-.121-.103-.209a5.8 5.8 0 0 0 1.432-1.977m2.058-.102a5.8 5.8 0 0 0-.782-2.306v-.016c-.069-.123.086-.263.185-.172c1.962 2.111 1.307 4.067.556 5.051c-.082.103-.23-.003-.189-.126a5.85 5.85 0 0 0 .23-2.431m1.776-.561a5.7 5.7 0 0 0-1.612-1.806v-.014c-.112-.085-.024-.274.114-.218c2.595 1.087 2.774 3.18 2.459 4.407a.12.12 0 0 1-.049.071a.11.11 0 0 1-.153-.026a.12.12 0 0 1-.022-.083a5.9 5.9 0 0 0-.737-2.331m-5.087.561c-.617.546-1.282.76-2.063 1c-.117 0-.195-.078-.156-.181c1.752-.909 2.376-1.649 2.999-2.778c0 0 .155-.118.188.085c0 .304-.349 1.329-.968 1.874m4.945 11.237a2.96 2.96 0 0 1-.937 1.553c-.346.346-.8.565-1.286.62a2.18 2.18 0 0 1-1.327-.62a2.96 2.96 0 0 1-.925-1.553a.24.24 0 0 1 .064-.198a.23.23 0 0 1 .193-.069h3.965a.23.23 0 0 1 .19.07c.05.053.073.125.063.197m-5.458-2.176a1.86 1.86 0 0 1-2.384-.245a1.98 1.98 0 0 1-.233-2.447c.207-.319.503-.566.848-.713a1.84 1.84 0 0 1 1.092-.11c.366.075.703.261.967.531a1.98 1.98 0 0 1 .408 2.114a1.93 1.93 0 0 1-.698.869zm8.495.005a1.86 1.86 0 0 1-2.381-.253a1.96 1.96 0 0 1-.547-1.366c0-.384.11-.76.32-1.079c.207-.319.503-.567.849-.713a1.84 1.84 0 0 1 1.093-.108c.367.076.704.262.968.534a1.98 1.98 0 0 1 .4 2.117a1.93 1.93 0 0 1-.702.868',
		},
		{
			id    : 'deno',
			label : 'Deno',
			run   : 'deno run -A npm:sizium',
			icon  : 'M1.105 18.02A11.9 11.9 0 0 1 0 12.985q0-.698.078-1.376a12 12 0 0 1 .231-1.34A12 12 0 0 1 4.025 4.02a12 12 0 0 1 5.46-2.771a12 12 0 0 1 3.428-.23c1.452.112 2.825.477 4.077 1.05a12 12 0 0 1 2.78 1.774a12.02 12.02 0 0 1 4.053 7.078A12 12 0 0 1 24 12.985q0 .454-.036.914a12 12 0 0 1-.728 3.305a12 12 0 0 1-2.38 3.875c-1.33 1.357-3.02 1.962-4.43 1.936a4.4 4.4 0 0 1-2.724-1.024c-.99-.853-1.391-1.83-1.53-2.919a5 5 0 0 1 .128-1.518c.105-.38.37-1.116.76-1.437c-.455-.197-1.04-.624-1.226-.829c-.045-.05-.04-.13 0-.183a.155.155 0 0 1 .177-.053c.392.134.869.267 1.372.35c.66.111 1.484.25 2.317.292c2.03.1 4.153-.813 4.812-2.627s.403-3.609-1.96-4.685s-3.454-2.356-5.363-3.128c-1.247-.505-2.636-.205-4.06.582c-3.838 2.121-7.277 8.822-5.69 15.032a.191.191 0 0 1-.315.19a12 12 0 0 1-1.25-1.634a12 12 0 0 1-.769-1.404M11.57 6.087c.649-.051 1.214.501 1.31 1.236c.13.979-.228 1.99-1.41 2.013c-1.01.02-1.315-.997-1.248-1.614c.066-.616.574-1.575 1.35-1.635',
		},
		{
			id      : 'homebrew',
			label   : 'Homebrew',
			run     : 'sizium',
			install : 'brew install pigeonposse/sizium/sizium',
			icon    : 'M7.938 0a.214.214 0 0 0-.206.156c-.316 1.104.179 2.15.838 2.935q.23.27.476.501a2 2 0 0 0-.665.02c-1.184.233-2.193.985-2.74 2.532a3.9 3.9 0 0 0-.2 1.466a1.565 1.565 0 0 0-1.156 1.504a1.59 1.59 0 0 0 1.227 1.541l.026 12.046c0 .195.1.377.264.482l.008.005c.537.31 2.047.812 5.21.812c3.238 0 4.7-.678 5.181-1.04l.008-.007a.57.57 0 0 0 .206-.439c.002-.344.002-1.136.002-1.604a.143.143 0 0 1 .147-.144c.397.006.869.006 1.318.005a1.826 1.826 0 0 0 1.832-1.825v-5.804a1.826 1.826 0 0 0-1.825-1.826H16.56a.14.14 0 0 1-.143-.144V10.6h.007v-.001a1.57 1.57 0 0 0 1.356-1.556c0-.816-.627-1.489-1.424-1.563c-.025-1.438-.437-2.126-.736-2.58l-.005-.007c-.364-.51-1.193-1.282-2.275-1.316c-.503-.016-.842.124-1.125.254c-.217.1-.42.177-.67.22c.002-1.286.945-1.981.945-1.981a.214.214 0 0 0 .05-.298s-.087-.122-.21-.26c-.121-.136-.269-.294-.47-.378a.2.2 0 0 0-.079-.017a.2.2 0 0 0-.145.055a4.3 4.3 0 0 0-.875 1.101a3 3 0 0 0-.133.273a3.5 3.5 0 0 0-.381-.846C9.794.978 9.063.436 8.017.016A.2.2 0 0 0 7.939 0zm.156.524c.85.378 1.43.83 1.79 1.403c.274.438.426.962.484 1.584a3 3 0 0 0-.012.462l-.168-.052a5.5 5.5 0 0 1-1.29-1.106c-.551-.657-.935-1.46-.804-2.291M11.8 1.618c.07.054.141.101.212.18c.034.039.032.04.058.073c-.332.308-1.07 1.144-.952 2.453a.214.214 0 0 0 .222.195c.469-.017.782-.172 1.056-.299c.273-.126.508-.228.931-.214c.875.027 1.639.715 1.939 1.134c.295.449.65 1 .663 2.36a1.7 1.7 0 0 0-.41.142a1.94 1.94 0 0 0-1.77-1.16a1.94 1.94 0 0 0-1.87 1.448a1.78 1.78 0 0 0-1.356-.64c-.484 0-.91.205-1.233.517a1.87 1.87 0 0 0-1.85-1.625c-.649 0-1.218.335-1.552.84a3 3 0 0 1 .157-.735c.51-1.437 1.355-2.045 2.42-2.254c.367-.073.664-.011.99.095s.671.262 1.094.342a.214.214 0 0 0 .252-.245c-.112-.67.073-1.266.336-1.744a3.7 3.7 0 0 1 .663-.863M7.44 6.611a1.442 1.442 0 0 1 1.363 1.925a.214.214 0 0 0 .168.283h.005a.214.214 0 0 0 .238-.146a1.373 1.373 0 0 1 2.613-.01a.214.214 0 0 0 .417-.09a1.51 1.51 0 0 1 1.504-1.664c.678 0 1.249.445 1.442 1.056a.214.214 0 0 0 .259.143l.15-.04a.2.2 0 0 0 .051-.02a1.14 1.14 0 0 1 1.702.995a1.14 1.14 0 0 1-.985 1.131h-.001a2.2 2.2 0 0 0-.485.126a11 11 0 0 1-1.176.365a.21.21 0 0 0-.162.186a1.3 1.3 0 0 1-.146.478a2.07 2.07 0 0 0-.239 1.111l.001.151a.44.44 0 0 1-.16.36a.67.67 0 0 1-.43.14a.586.586 0 0 1-.588-.59a.8.8 0 0 0-.38-.681l-.002-.002c-.24-.145-.43-.37-.532-.636a.21.21 0 0 0-.207-.138a19.5 19.5 0 0 1-5.37-.6l-.003-.002a9 9 0 0 0-.838-.194h.003a1.16 1.16 0 0 1-.937-1.134c0-.619.488-1.118 1.101-1.14a.214.214 0 0 0 .204-.176a1.44 1.44 0 0 1 1.42-1.187m8.549 4.106v.455c0 .314.259.573.572.573h1.329a1.397 1.397 0 0 1 1.397 1.397v5.804a1.396 1.396 0 0 1-1.402 1.396h-.002c-.448.002-.918 0-1.31-.005a.573.573 0 0 0-.584.573c0 .468 0 1.262-.002 1.603v.001q-.002.065-.05.107c-.346.26-1.75.95-4.915.95c-3.107 0-4.587-.52-4.99-.752a.14.14 0 0 1-.065-.118l-.025-11.955q.217.05.431.11h.003c.115.031.246.064.383.097v10.37c0 .129.069.247.18.31c.453.217 1.767.732 4.071.732c2.32 0 3.595-.626 4.022-.884a.36.36 0 0 0 .164-.3l.001-10.21q.4-.111.792-.254m-7.99.894a.493.493 0 0 1 .494.493v8.578a.493.493 0 0 1-.493.493a.493.493 0 0 1-.494-.493v-8.578A.493.493 0 0 1 8 11.611zm8.652 1.14a.663.663 0 0 0-.662.662v5.208a.663.663 0 0 0 .662.662h1.14a.663.663 0 0 0 .662-.662v-5.209a.663.663 0 0 0-.662-.662zm0 .428h1.14a.233.233 0 0 1 .233.233v5.21a.233.233 0 0 1-.233.232h-1.14a.233.233 0 0 1-.233-.233v-5.209a.233.233 0 0 1 .233-.233',
		},
	]

	let activeManager = $state( 'npm' )
	let expanded      = $state( !pkg.activeQuery )
	let lastQuery     = pkg.activeQuery
	let copied        = $state<string | null>( null )

	$effect( () => {

		const query = pkg.activeQuery
		if ( query === lastQuery ) return
		lastQuery = query
		expanded  = !query

	} )
	let timer : ReturnType<typeof setTimeout> | undefined

	const stripLocalPrefix = ( value: string ) => value.replace( /^local(?:-dir)?:/, '' )

	const queryTokens = $derived(
		pkg.activeQuery.split( ',' ).map( value => value.trim() ).filter( Boolean ),
	)

	const firstPackage = $derived.by( () => {

		if ( pkg.data?.main?.name ) return pkg.data.main.name
		const firstResult = pkg.compareResults.find( result => result.data )
		if ( firstResult?.data ) return firstResult.data.id
		return stripLocalPrefix( queryTokens[0] || '' ) || 'clippium'

	} )

	const comparePackages = $derived.by( () => {

		if ( queryTokens.length > 1 ) {

			const resolved = queryTokens.map( ( token, index ) => {

				const result = pkg.compareResults[index]
				return result?.data?.id || stripLocalPrefix( token )

			} ).filter( Boolean )
			if ( resolved.length > 1 ) return resolved.slice( 0, 4 ).join( ',' )

		}
		return `${firstPackage},sizium`

	} )

	const currentManager = $derived( managers.find( manager => manager.id === activeManager ) || managers[0] )

	const commands = $derived( [
		...( currentManager.install
			? [
				{
					id      : 'install',
					label   : t( 'cliInstall' ),
					command : currentManager.install,
				},
			]
			: [] ),
		{
			id      : 'inspect',
			label   : t( 'cliInspect' ),
			command : `${currentManager.run} -i ${firstPackage}`,
		},
		{
			id      : 'compare',
			label   : t( 'cliCompare' ),
			command : `${currentManager.run} ${comparePackages}`,
		},
	] )

	const copy = async ( command: string ) => {

		try {

			await navigator.clipboard.writeText( command )
			copied = command
			if ( timer ) clearTimeout( timer )
			timer = setTimeout( () => {

				copied = null

			}, 1_800 )

		}
		catch {

			return

		}

	}

	const onTabKeyDown = ( event: KeyboardEvent, index: number ) => {

		const keys = [
			'ArrowRight',
			'ArrowDown',
			'ArrowLeft',
			'ArrowUp',
			'Home',
			'End',
		]
		if ( !keys.includes( event.key ) ) return
		event.preventDefault()

		let next = index
		if ( event.key === 'ArrowRight' || event.key === 'ArrowDown' ) next = ( index + 1 ) % managers.length
		else if ( event.key === 'ArrowLeft' || event.key === 'ArrowUp' ) next = ( index - 1 + managers.length ) % managers.length
		else if ( event.key === 'Home' ) next = 0
		else if ( event.key === 'End' ) next = managers.length - 1

		const manager = managers[next]
		activeManager = manager.id
		document.getElementById( `cli-tab-${manager.id}` )?.focus()

	}

</script>

<section
	class={[ 'cli-cta', expanded && 'cli-cta--expanded' ]}
	aria-labelledby="cli-cta-title"
>
	<div class="cli-cta--intro">
		<span class="cli-cta--icon"><span class={TERMINAL_ICON}></span></span>
		<div class="cli-cta--text">
			<h2 id="cli-cta-title">{t( 'cliTitle' )}</h2>
			<p>{t( 'cliIntro' )}</p>
		</div>
		<button
			class="cli-cta--toggle"
			aria-controls="cli-cta-body"
			aria-expanded={expanded}
			aria-label={expanded ? t( 'cliHide' ) : t( 'cliShow' )}
			onclick={() => expanded = !expanded}
			title={expanded ? t( 'cliHide' ) : t( 'cliShow' )}
			type="button"
		>
			<span
				class={[
					'cli-cta--chevron',
					CHEVRON_DOWN_ICON,
					expanded && 'cli-cta--chevron-open',
				]}
			></span>
		</button>
	</div>

	{#if expanded}
		<div
			id="cli-cta-body"
			class="cli-cta--body"
		>
			<div class="cli-cta--tabs-wrap">
				<div
					class="cli-cta--tabs"
					aria-label={t( 'cliTitle' )}
					role="tablist"
				>
					{#each managers as manager, index ( manager.id )}
						<button
							id={`cli-tab-${manager.id}`}
							class={[ 'cli-cta--tab', activeManager === manager.id && 'cli-cta--tab-active' ]}
							aria-controls="cli-cta-panel"
							aria-selected={activeManager === manager.id}
							onclick={() => activeManager = manager.id}
							onkeydown={event => onTabKeyDown( event, index )}
							role="tab"
							tabindex={activeManager === manager.id ? 0 : -1}
							type="button"
						>
							<svg
								class="cli-cta--tab-icon"
								aria-hidden="true"
								viewBox="0 0 24 24"
							>
								<path
									d={manager.icon}
									fill="currentColor"
								/>
							</svg>
							<span>{manager.label}</span>
						</button>
					{/each}
				</div>

				<div
					id="cli-cta-panel"
					class="cli-cta--panel"
					aria-labelledby={`cli-tab-${currentManager.id}`}
					role="tabpanel"
					tabindex="0"
				>
					{#each commands as item ( item.id )}
						<div class="cli-cta--command">
							<span class="cli-cta--kind">{item.label}</span>
							<code>
								<span class="cli-cta--prompt">$</span>
								{item.command}
							</code>
							<button
								class="cli-cta--copy"
								aria-label={t( 'cliCopy', {
									manager : currentManager.label,
									command : item.command,
								} )}
								onclick={() => copy( item.command )}
								type="button"
							>
								<span class={copied === item.command ? CHECK_ICON : COPY_ICON}></span>
							</button>
						</div>
					{/each}
				</div>
			</div>
		</div>
	{/if}
</section>
