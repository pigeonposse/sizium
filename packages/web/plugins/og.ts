import { Resvg }        from '@resvg/resvg-js'
import {
	readFile, writeFile,
} from 'node:fs/promises'
import { join } from 'node:path'
import satori   from 'satori'
import { html } from 'satori-html'

import type { Plugin } from 'vite'

type OgPluginOptions = {
	title       : string
	description : string
	action      : string
	siteUrl     : string
	outDir      : string
	logoPath    : string
}

const FONT_FAMILY  = 'Open Sans'
const FONT_WEIGHTS = [
	400,
	600,
	700,
] as const

const escapeHtml = ( value: string ) => value
	.replaceAll( '&', '&amp;' )
	.replaceAll( '<', '&lt;' )
	.replaceAll( '>', '&gt;' )
	.replaceAll( '"', '&quot;' )

/**
 * Downloads a Google Font as an ArrayBuffer.
 *
 * @param   {number}               weight - Font weight.
 * @returns {Promise<ArrayBuffer>}        Font data.
 */
const getFontData = async ( weight: number ): Promise<ArrayBuffer> => {

	const cssResponse = await fetch(
		`https://fonts.googleapis.com/css2?family=${FONT_FAMILY.replaceAll( ' ', '+' )}:wght@${weight}&display=swap`,
		{ signal: AbortSignal.timeout( 10_000 ) },
	)

	if ( !cssResponse.ok ) throw new Error( `Unable to download font stylesheet (${cssResponse.status})` )

	const css    = await cssResponse.text()
	const source = css.match( /src: url\((.+)\) format\('(opentype|truetype)'\)/ )?.[1]
	if ( !source ) throw new Error( 'Unable to resolve font file URL' )

	const fontResponse = await fetch( source, { signal: AbortSignal.timeout( 10_000 ) } )
	if ( !fontResponse.ok ) throw new Error( `Unable to download font file (${fontResponse.status})` )

	return fontResponse.arrayBuffer()

}

/**
 * Generates a modern Open Graph image at build time.
 *
 * @param   {OgPluginOptions} options - Plugin options.
 * @returns {Plugin}                  Vite plugin.
 */
export const ogImagePlugin = ( options: OgPluginOptions ): Plugin => {

	let resolvedOutDir = options.outDir

	return {
		name  : 'sizium:og-image',
		apply : 'build',
		applyToEnvironment( environment ) {

			return environment.config.consumer === 'client'

		},
		configResolved( config ) {

			resolvedOutDir = join( config.root, options.outDir )

		},
		async closeBundle() {

			try {

				const logo     = await readFile( join( process.cwd(), options.logoPath ) )
				const logoData = `data:image/png;base64,${logo.toString( 'base64' )}`
				const fonts    = await Promise.all( FONT_WEIGHTS.map( async weight => ( {
					name  : FONT_FAMILY,
					data  : await getFontData( weight ),
					weight,
					style : 'normal' as const,
				} ) ) )

				const markup = html( `
					<div style="display:flex;width:100%;height:100%;padding:64px;box-sizing:border-box;background-color:#0a081a;color:#e3e9fc;font-family:'${FONT_FAMILY}',sans-serif;position:relative;overflow:hidden;">
						<div style="display:flex;position:absolute;top:-180px;right:-120px;width:640px;height:640px;border-radius:50%;background:linear-gradient(135deg,#7375e1,#423d96);opacity:0.55;filter:blur(90px);"></div>
						<div style="display:flex;position:absolute;bottom:-220px;left:-140px;width:560px;height:560px;border-radius:50%;background:linear-gradient(135deg,#5e57d4,#393778);opacity:0.45;filter:blur(100px);"></div>
						<div style="display:flex;flex-direction:column;justify-content:space-between;flex:1;z-index:1;">
							<div style="display:flex;align-items:center;gap:20px;">
								<img src="${logoData}" width="72" height="72" style="border-radius:16px;" />
								<span style="font-size:28px;font-weight:600;letter-spacing:6px;color:#afbaf2;">PIGEONPOSSE</span>
							</div>
							<div style="display:flex;flex-direction:column;gap:18px;">
								<h1 style="margin:0;font-size:96px;line-height:1;font-weight:700;color:#e3e9fc;letter-spacing:-2px;">${escapeHtml( options.title.toUpperCase() )}</h1>
								<p style="margin:0;font-size:34px;font-weight:600;color:#cdd6f8;">${escapeHtml( options.description )}</p>
								<p style="margin:0;font-size:24px;font-weight:400;color:#8e97eb;">${escapeHtml( options.action )}</p>
							</div>
							<div style="display:flex;align-items:center;justify-content:space-between;font-size:22px;color:#afbaf2;">
								<span>${escapeHtml( options.siteUrl.replace( /^https?:\/\//, '' ) )}</span>
								<span style="padding:10px 18px;border-radius:999px;background:rgba(115,117,225,0.2);color:#cdd6f8;">Open Source · MIT</span>
							</div>
						</div>
					</div>
				` )

				const svg = await satori( markup, {
					width  : 1200,
					height : 630,
					fonts,
				} )
				const png = new Resvg( svg ).render().asPng()

				await writeFile( join( resolvedOutDir, 'og.png' ), png )
				console.log( '🖼️  Open Graph image generated: og.png' )

			}
			catch ( error ) {

				const message = error instanceof Error ? error.message : String( error )
				console.warn( `⚠️  Open Graph image skipped: ${message}` )

			}

		},
	}

}
