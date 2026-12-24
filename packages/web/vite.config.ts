/* eslint-disable camelcase */
import { image2ascii } from '@ascii-kit/image'
import {
	dedent,
	removeEmptyLines,
} from '@dovenv/core/utils'
import adapter             from '@sveltejs/adapter-cloudflare'
import extractorSvelte     from '@unocss/extractor-svelte'
import { withPwa }         from '@vite-pwa/sveltekit'
import { generateSitemap } from 'sitemap-ts'
import {
	presetIcons,
	presetWind4,
	transformerDirectives,
} from 'unocss'
import unocss           from 'unocss/vite'
import { defineConfig } from 'vite'

import pkg               from './package.json' with { type: 'json' }
import mainPkg           from '../../package.json' with { type: 'json' }
import { ogImagePlugin } from './plugins/og.ts'

const i18n = {
	defaultLanguage : 'en',
	languages       : [ 'en' ],
}

const asciiLogo = async () => {

	try {

		const response = await fetch( 'https://github.com/pigeonposse.png?size=72', { signal: AbortSignal.timeout( 5_000 ) } )
		if ( !response.ok ) throw new Error( `GitHub responded with ${response.status}` )

		const input = await response.arrayBuffer()
		const value = await image2ascii( input, { chars: ' -.@' } )

		return `${dedent( removeEmptyLines( value ) )}\n\nMade with ❤️ by ${mainPkg.extra.collective.name}\n\nWeb: ${mainPkg.extra.collective.url}\nProjects: ${mainPkg.extra.collective.gh}\nDonate: ${mainPkg.extra.collective.funding}`

	}
	catch ( error ) {

		const message = error instanceof Error ? error.message : String( error )
		return `Sizium — ${mainPkg.extra.shortDesc}\n\nWeb: ${mainPkg.extra.collective.url}\n(ASCII logo skipped: ${message})`

	}

}

export const colors = {
	primary : {
		50  : '#f0f3fd',
		100 : '#e3e9fc',
		200 : '#cdd6f8',
		300 : '#afbaf2',
		400 : '#8e97eb',
		500 : '#7375e1',
		600 : '#5e57d4',
		700 : '#5148ba',
		800 : '#423d96',
		900 : '#393778',
		950 : '#0a081a',
	},
}

const clientOutDir = '.svelte-kit/output/client'

const securityHeaders = {
	'X-Content-Type-Options'     : 'nosniff',
	'X-Frame-Options'            : 'DENY',
	'Referrer-Policy'            : 'strict-origin-when-cross-origin',
	'Permissions-Policy'         : 'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
	'Cross-Origin-Opener-Policy' : 'same-origin',
	'X-DNS-Prefetch-Control'     : 'off',
}

export default defineConfig( {
	server : {
		host    : 'localhost',
		headers : securityHeaders,
	},
	preview : { headers: securityHeaders },
	plugins : [
		ogImagePlugin( {
			title       : mainPkg.extra.productName,
			description : mainPkg.extra.shortDesc,
			action      : mainPkg.extra.action,
			siteUrl     : mainPkg.homepage,
			outDir      : clientOutDir,
			logoPath    : 'static/favicon.png',
		} ),
		withPwa(
			{
				adapter : adapter(),
				csp     : {
					mode       : 'auto',
					directives : {
						'default-src' : [ 'self' ],
						'script-src'  : [ 'self', 'https://static.cloudflareinsights.com' ],
						'style-src'   : [ 'self', 'unsafe-inline' ],
						'img-src'     : [
							'self',
							'data:',
							'https:',
						],
						'font-src'    : [ 'self' ],
						'connect-src' : [
							'self',
							'https://registry.npmjs.org',
							'https://cloudflareinsights.com',
						],
						'object-src'   : [ 'none' ],
						'base-uri'     : [ 'self' ],
						'form-action'  : [ 'self' ],
						'manifest-src' : [ 'self' ],
						'worker-src'   : [ 'self' ],
					},
				},
			},
			{
				registerType   : 'autoUpdate',
				injectRegister : 'script-defer',
				pwaAssets      : {
					image  : 'static/favicon.png',
					preset : 'minimal-2023',
				},
				manifest : {
					name             : mainPkg.extra.productName,
					short_name       : mainPkg.extra.productName,
					description      : mainPkg.extra.shortDesc,
					lang             : i18n.defaultLanguage,
					categories       : [ 'productivity', 'utilities' ],
					theme_color      : colors.primary[500],
					background_color : colors.primary[950],
					display          : 'standalone',
					start_url        : '/?source=pwa',
					scope            : '/',
				},
				generateSW : { globPatterns: [ '**/*.{css,js,html,svg,png,ico,txt,woff2}' ] },
				devOptions : {
					enabled          : true,
					suppressWarnings : true,
					navigateFallback : '/',
				},
			},
		),
		{
			name  : 'sizium:sitemap',
			apply : 'build',
			applyToEnvironment( environment ) {

				return environment.config.consumer === 'client'

			},
			async closeBundle() {

				await generateSitemap( {
					hostname          : mainPkg.homepage,
					outDir            : clientOutDir,
					i18n,
					dynamicRoutes     : [ '/' ],
					generateRobotsTxt : true,
					robots            : [
						{
							userAgent : '*',
							allow     : '/',
						},
					],
				} )
				console.log( '🗺️  Sitemap generated' )

			},
		},
		unocss( {
			presets : [
				presetWind4( { dark: 'class' } ),
				presetIcons( {
					prefix      : 'i-',
					collections : {
						'fa6-solid'  : () => import( '@iconify-json/fa6-solid/icons.json', { with: { type: 'json' } } ).then( i => i.default ),
						'fa6-brands' : () => import( '@iconify-json/fa6-brands/icons.json', { with: { type: 'json' } } ).then( i => i.default ),
					},
					extraProperties : {
						'display'        : 'inline-block',
						'vertical-align' : 'middle',
					},
				} ),
			],
			content      : { pipeline: { include: [ /\.(vue|svelte|[jt]sx|vine.ts|mdx?|astro|elm|php|phtml|html)($|\?)/, 'src/**/*.{js,ts}' ] } },
			extractors   : [ extractorSvelte() ],
			transformers : [ transformerDirectives() ],
			theme        : { colors },
		} ),
	],
	define : {
		PKG        : pkg,
		MAIN_PKG   : mainPkg,
		LOGO_ASCII : JSON.stringify( await asciiLogo() ),
	},
} )
