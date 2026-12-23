import {
	SiziumLocal,
	SiziumRegistry,
} from '@sizium/core'
import { z } from 'zod'

import {
	loadPackageJson,
	toCorePackageJson,
} from '../package-json'
import { analyzeInstallScripts }            from '../risk'
import { detectInstallScriptsOutputSchema } from '../schemas'
import {
	parsePackageSpec,
	toPackageSpec,
	toSizeInfo,
} from '../utils'
import {
	READ_ONLY_TOOL_ANNOTATIONS,
	toToolResult,
} from './tool-result'

import type {
	InstallScriptRisk,
	RiskLevel,
	ScriptRiskLevel,
} from '../risk'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

export type DetectInstallScriptsInput = {
	package? : string
	version? : string
	source?  : string
}

export type DetectInstallScriptsResult = {
	id                         : string
	source                     : string
	size                       : ReturnType<typeof toSizeInfo>
	packageNum                 : number
	risk                       : RiskLevel
	hasInstallScripts          : boolean
	totalScripts               : number
	packagesWithInstallScripts : number
	riskBreakdown              : Record<ScriptRiskLevel, number>
	installScripts             : InstallScriptRisk[]
}

export const detectInstallScripts = async ( input: DetectInstallScriptsInput ): Promise<DetectInstallScriptsResult> => {

	const packageInput = typeof input.package === 'string' ? input.package.trim() : ''
	const sourceInput  = typeof input.source === 'string' ? input.source.trim() : ''

	if ( packageInput !== '' && sourceInput !== '' )
		throw new Error( 'Provide either "package" or "source", not both.' )

	if ( packageInput === '' && sourceInput === '' )
		throw new Error( 'Provide a package spec (package) or a package.json path/URL/JSON string (source).' )

	let data,
		sourceLabel: string

	if ( sourceInput !== '' ) {

		const loaded = await loadPackageJson( sourceInput )
		data         = await new SiziumLocal( JSON.stringify( toCorePackageJson( loaded.raw ) ) ).get()
		sourceLabel  = loaded.source

	}
	else {

		const spec  = parsePackageSpec( packageInput, input.version )
		sourceLabel = toPackageSpec( spec )
		data        = await new SiziumRegistry( sourceLabel ).get()

	}

	const analysis = analyzeInstallScripts( data )

	return {
		id                         : data.id,
		source                     : sourceLabel,
		size                       : toSizeInfo( data.size ),
		packageNum                 : data.packageNum,
		risk                       : analysis.risk,
		hasInstallScripts          : analysis.totalScripts > 0,
		totalScripts               : analysis.totalScripts,
		packagesWithInstallScripts : analysis.packagesWithScripts,
		riskBreakdown              : analysis.riskBreakdown,
		installScripts             : analysis.scripts,
	}

}

export const registerDetectInstallScriptsTool = ( server: McpServer ) => {

	server.registerTool(
		'detect_install_scripts',
		{
			title       : 'Detect install scripts and risk',
			description : 'Scan an npm package (including all transitive dependencies) or a package.json/source for lifecycle install scripts (preinstall/install/postinstall/prepare/etc.) and flag common risk signals such as network downloads, shell piping, base64/eval obfuscation and credential access. Returns a heuristic risk level and per-script reasons; it never installs or runs code.',
			inputSchema : {
				package : z.string().min( 1 ).optional().describe( 'npm package spec, optionally with version/range (for example: esbuild@0.25.0).' ),
				version : z.string().min( 1 ).optional().describe( 'Optional version or semver range for package.' ),
				source  : z.string().min( 1 ).optional().describe( 'Alternatively, a package.json path, directory, http(s) URL or inline JSON string.' ),
			},
			outputSchema : detectInstallScriptsOutputSchema,
			annotations  : {
				...READ_ONLY_TOOL_ANNOTATIONS,
				title : 'Detect install scripts and risk',
			},
		},
		async ( args: DetectInstallScriptsInput ) => {

			return toToolResult( await detectInstallScripts( args ) )

		},
	)

}
