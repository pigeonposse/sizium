/**
 * ESLint config.
 *
 * @description ESLint config for JavaScript and TypeScript projects.
 * @see https://eslint.org/docs
 * @see https://typescript-eslint.io/
 */
import { setConfig } from '@dovenv/theme-pigeonposse/eslint'

const config = setConfig( {
	general    : 'ts',
	gitignore  : true,
	json       : true,
	jsdoc      : true,
	md         : false,
	package    : true,
	toml       : true,
	playwright : true,
	ignore     : [
		'./docs/**/*.md',
		'**/docs/data/**/*.md',
		'**/CHANGELOG.md',
		'**/examples/**/partials/*',
		'**/.dovenv/**/partials/*',
		'**/.dovenv/**/templates/*',
		'**/*.{svelte,html}',
		'**/api-client/data/**/*',
		'**/dev-dist/**',
		'**/build/**',
		'**/.svelte-kit/**',
		'**/.cloudflare/**',
	],
} )

export default [
	...config,
	{
		files : [ 'packages/lib/package.json' ],
		rules : { 'package-json/no-redundant-publishConfig': 'off' },
	},
]
