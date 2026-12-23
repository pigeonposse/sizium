import { defineConfig } from '@dovenv/core'
import { joinUrl }      from '@dovenv/core/utils'
import {
	pigeonposseTheme,
	docs,
	Predocs,
} from '@dovenv/theme-pigeonposse'

import core from '../../.dovenv/const.js'

const ICON = {
	LIB      : '📚',
	BIN      : '🔢',
	CLI      : '🔢',
	REST_API : '🌐',
	START    : '🏁',
	API      : '📖',
	EXAMPLES : '💡',
	CORE     : '☀️',
	WEB      : '🌐',
	FAQ      : '❓',
	SECURITY : '🛡️',
	PACKAGE  : '📦',
}

export default defineConfig(
	pigeonposseTheme( {
		core,
		docs : async utils => {

			const sidebar = [
				{
					text  : 'Start here',
					items : [
						{
							text : `What is ${core.pkg.extra.productName.toUpperCase()}?`,
							link : '/guide/',
						},
						{
							text : `${ICON.WEB} Web app guide`,
							link : '/guide/web',
						},
						{
							text : `${ICON.FAQ} FAQ & troubleshooting`,
							link : '/guide/faq',
						},
					],
				},
				{
					text  : 'Use Sizium',
					items : [
						{
							text  : `${ICON.LIB} Library + CLI`,
							items : [
								{
									text : `${ICON.START} Get started`,
									link : '/guide/lib/',
								},
								{
									text : `${ICON.API} API reference`,
									link : '/guide/lib/api',
								},
							],
						},
						{
							text  : `${ICON.CLI} CLI`,
							items : [
								{
									text : `${ICON.START} Get started`,
									link : '/guide/cli/',
								},
								{
									text : `${ICON.API} API reference`,
									link : '/guide/cli/api',
								},
							],
						},
						{
							text  : `${ICON.CORE} Core library`,
							items : [
								{
									text : `${ICON.START} Get started`,
									link : '/guide/core/',
								},
								{
									text : `${ICON.API} API reference`,
									link : '/guide/core/api',
								},
							],
						},
						{
							text  : `${ICON.REST_API} REST API`,
							items : [
								{
									text : `${ICON.START} Get started`,
									link : '/guide/api/',
								},
								{
									text : `${ICON.API} API reference`,
									link : '/guide/api/api',
								},
								{
									text : `🖥️ Client`,
									link : '/guide/api-client/',
								},
								{
									text : `🟢 Node server`,
									link : '/guide/node-server/',
								},
							],
						},
					],
				},
			]

			const data = await docs.getPkgConfig(
				utils.pkg || {},
			)

			return {
				...data,
				input     : '../../docs',
				output    : './build',
				version   : core.corePkg?.version,
				vitepress : {
					ignoreDeadLinks : true,
					themeConfig     : {
						outline : { level: [ 2, 3 ] },
						footer  : {
							message   : 'Released under the MIT License.',
							copyright : `Copyright © ${new Date().getFullYear()} ${core.pkg.extra.collective.name}`,
						},
					},
				},
				sidebar : {
					'/guide/'       : sidebar,
					'/todo/'        : sidebar,
					'/contributors' : sidebar,
				},
				autoSidebar : {
					intro     : false,
					reference : false,
				},
				nav : [
					{
						text : 'Guide',
						link : '/guide/',
					},
					{
						text : 'Web app',
						link : core.pkg.homepage,
					},
					{
						text : 'GitHub',
						link : core.pkg.repository.url,
					},
				],
				download : {
					groups : { bin: 'Executables' },
					items  : {
						...core.pkg.extra.downloadUrl,
						all : {
							name : 'View all',
							type : 'bin',
							url  : joinUrl( core.corePkg.repository.url, 'releases' ),
						},
					},
				},
				styles : { color: { secondary: '#7375e1' } },
			}

		},
	} ),
	{
		custom : {
			predocs : {
				desc : 'build docs pages',
				fn   : async ( { utils } ) => {

					const docs = new Predocs( { utils } )
					const log  = docs.utils.logGroup( 'Predocs' )

					log.info( '🏁', 'Starting documentation generation...' )
					log.step()

					await docs.setIndexFile( {
						noFeatures : true,
						noAction   : true,
						custom     : {
							hero : {
								name    : core.pkg.extra.productName.toUpperCase(),
								tagline : core.pkg.extra.shortDesc,
								text    : 'See how much an npm package really takes once installed.',
								image   : {
									src : '/logo.png',
									alt : core.pkg.extra.productName,
								},
								actions : [
									{
										theme : 'brand',
										text  : 'Get started',
										link  : '/guide/',
									},
									{
										theme : 'alt',
										text  : 'Open the web app',
										link  : core.pkg.homepage,
									},
								],
							},
							features : [
								{
									title   : 'True package size',
									icon    : ICON.PACKAGE,
									details : 'Total unpacked size of the package plus every dependency, in KB and MB.',
									link    : '/guide/',
								},
								{
									title   : 'Dependency inspector',
									icon    : ICON.SECURITY,
									details : 'Filter and sort the tree, check module types, types, licenses, and install scripts.',
									link    : '/guide/web',
								},
								{
									title   : 'CLI & library',
									icon    : ICON.LIB,
									details : 'Use Sizium from your terminal or inside your Node.js and TypeScript projects.',
									link    : '/guide/lib/',
								},
								{
									title   : 'REST API',
									icon    : ICON.REST_API,
									details : 'Embed the API in your own server or use the ready-to-run Node.js server.',
									link    : '/guide/api/',
								},
								{
									title   : 'Core library',
									icon    : ICON.CORE,
									details : 'A lightweight package for your own tools when you do not need the CLI.',
									link    : '/guide/core/',
								},
								{
									title   : 'Open source & free',
									icon    : ICON.START,
									details : 'MIT licensed, no accounts or API keys, and safe to run without installing packages.',
									link    : '/guide/faq',
								},
							],
						},
					} )
					await docs.setContributorsFile()
					await docs.setGuideIndexFile()
					await docs.setGuideSectionIndexFile( {
						none : [
							'config',
							'theme',
							'plugin',
						],
					} )

					await docs.setPackageFiles( { packages: false } )

					log.step()
					log.success( '✨', 'Documentation generated!' )

				},
			},
		},
	},
)
