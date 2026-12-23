import type {
	JsonLdProps,
	MetaTagsProps,
} from 'svelte-meta-tags'

export const prerender = 'auto'

export const load = () => {

	const siteUrl        = MAIN_PKG.homepage.replace( /\/$/, '' )
	const title          = `${MAIN_PKG.extra.productName} — ${MAIN_PKG.extra.shortDesc}`
	const description    = `${MAIN_PKG.extra.shortDesc}. ${MAIN_PKG.extra.action}. Inspect full dependency trees, total unpacked size, module type, install scripts, and local package.json files.`
	const ogImage        = new URL( '/og.png', MAIN_PKG.homepage ).toString()
	const keywords       = [
		...MAIN_PKG.keywords,
		'npm package size',
		'npm dependency tree',
		'package size inspector',
		'local package.json',
		'package inspector',
	]
	const organizationId = `${siteUrl}/#organization`
	const websiteId      = `${siteUrl}/#website`
	const webAppId       = `${siteUrl}/#webapp`
	const socialLinks    = Object.values( MAIN_PKG.extra.collective.socialUser )

	const meta: MetaTagsProps = {
		title,
		description,
		keywords,
		canonical             : MAIN_PKG.homepage,
		robots                : 'index, follow',
		additionalRobotsProps : {
			maxSnippet      : -1,
			maxImagePreview : 'large',
			maxVideoPreview : -1,
		},
		openGraph : {
			title,
			description,
			url      : MAIN_PKG.homepage,
			siteName : MAIN_PKG.extra.productName,
			type     : 'website',
			locale   : 'en_US',
			images   : [
				{
					url    : ogImage,
					width  : 1200,
					height : 630,
					alt    : `${MAIN_PKG.extra.productName} — ${MAIN_PKG.extra.shortDesc}`,
				},
			],
		},
		twitter : {
			cardType : 'summary_large_image',
			site     : '@pigeonposse_',
			creator  : '@angelespejo',
			title,
			description,
			image    : ogImage,
			imageAlt : `${MAIN_PKG.extra.productName} — ${MAIN_PKG.extra.shortDesc}`,
		},
		additionalMetaTags : [
			{
				name    : 'application-name',
				content : MAIN_PKG.extra.productName,
			},
			{
				name    : 'author',
				content : MAIN_PKG.author.name,
			},
			{
				name    : 'format-detection',
				content : 'telephone=no',
			},
			{
				name    : 'apple-mobile-web-app-title',
				content : MAIN_PKG.extra.productName,
			},
		],
	}

	const jsonld: JsonLdProps = {
		output : 'head',
		schema : {
			'@context' : 'https://schema.org',
			'@graph'   : [
				{
					'@type' : 'Organization',
					'@id'   : organizationId,
					'name'  : MAIN_PKG.extra.collective.name,
					'url'   : MAIN_PKG.extra.collective.url,
					'email' : MAIN_PKG.extra.collective.email,
					'logo'  : {
						'@type'  : 'ImageObject',
						'url'    : `${siteUrl}/favicon.png`,
						'width'  : 512,
						'height' : 512,
					},
					'sameAs' : [ MAIN_PKG.extra.collective.gh, ...socialLinks ],
				},
				{
					'@type'           : 'WebSite',
					'@id'             : websiteId,
					'url'             : MAIN_PKG.homepage,
					'name'            : MAIN_PKG.extra.productName,
					'description'     : description,
					'inLanguage'      : 'en',
					'publisher'       : { '@id': organizationId },
					'potentialAction' : {
						'@type'  : 'SearchAction',
						'target' : {
							'@type'       : 'EntryPoint',
							'urlTemplate' : `${siteUrl}/?s={search_term_string}`,
						},
						'query-input' : 'required name=search_term_string',
					},
				},
				{
					'@type'                  : 'WebApplication',
					'@id'                    : webAppId,
					'name'                   : title,
					'url'                    : MAIN_PKG.homepage,
					'description'            : description,
					'applicationCategory'    : 'DeveloperApplication',
					'applicationSubCategory' : 'npm package inspector',
					'operatingSystem'        : 'Any',
					'browserRequirements'    : 'Requires JavaScript. Works in modern browsers.',
					'softwareVersion'        : PKG.version,
					'isAccessibleForFree'    : true,
					'offers'                 : {
						'@type'         : 'Offer',
						'price'         : '0',
						'priceCurrency' : 'USD',
					},
					'license'     : MAIN_PKG.extra.licenseURL,
					'keywords'    : keywords.join( ', ' ),
					'inLanguage'  : 'en',
					'featureList' : [
						'Inspect npm package size',
						'Full dependency tree breakdown',
						'Compare multiple packages',
						'Local package.json and project folder support',
						'size, module type, license, and install script metadata',
						'CLI, JavaScript library, and REST API',
						'Completely free and open source',
					],
					'publisher' : { '@id': organizationId },
					'author'    : { '@id': organizationId },
					'sameAs'    : [
						MAIN_PKG.repository.url,
						MAIN_PKG.extra.docsURL,
						MAIN_PKG.extra.libraryURL,
					],
				},
				{
					'@type'               : 'SoftwareSourceCode',
					'name'                : MAIN_PKG.extra.libraryID,
					'description'         : description,
					'codeRepository'      : MAIN_PKG.repository.url,
					'programmingLanguage' : 'TypeScript',
					'runtimePlatform'     : 'Node.js',
					'license'             : MAIN_PKG.extra.licenseURL,
					'version'             : PKG.version,
					'author'              : { '@id': organizationId },
					'publisher'           : { '@id': organizationId },
				},
			],
		},
	}

	return {
		meta,
		jsonld,
	}

}
