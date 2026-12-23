import { getInstallScriptEntries } from './utils'

import type { LifecycleScriptEntry } from './utils'
import type { SiziumResponse }       from '@sizium/core'

export type RiskLevel = 'none' | 'low' | 'medium' | 'high'
export type ScriptRiskLevel = Exclude<RiskLevel, 'none'>

export type InstallScriptRisk = LifecycleScriptEntry & {
	risk    : ScriptRiskLevel
	reasons : string[]
}

export type InstallScriptsAnalysis = {
	risk                : RiskLevel
	scripts             : InstallScriptRisk[]
	totalScripts        : number
	packagesWithScripts : number
	riskBreakdown       : Record<ScriptRiskLevel, number>
}

const RISK_ORDER: Record<RiskLevel, number> = {
	none   : 0,
	low    : 1,
	medium : 2,
	high   : 3,
}

const PHASE_REASONS: Record<string, string> = {
	preinstall  : 'runs before package installation',
	install     : 'runs during package installation',
	postinstall : 'runs after package installation',
	prepare     : 'runs on local installs and git dependencies',
	prepublish  : 'runs during the npm publish/pack lifecycle',
	preprepare  : 'runs during the npm publish/pack lifecycle',
	postprepare : 'runs during the npm publish/pack lifecycle',
}

type PatternRule = {
	pattern : RegExp
	reason  : string
}

const HIGH_RISK_PATTERNS: PatternRule[] = [
	{
		pattern : /\b(?:curl|wget)\b/i,
		reason  : 'uses a network downloader (curl/wget)',
	},
	{
		pattern : /\bfetch\s*\(|(?:https?|node:https?)\s*\.\s*(?:get|request)\b/i,
		reason  : 'performs network requests',
	},
	{
		pattern : /\b(?:Invoke-WebRequest|Invoke-RestMethod|iwr)\b/i,
		reason  : 'uses PowerShell web download commands',
	},
	{
		pattern : /\|\s*(?:sh|bash|zsh|dash|ksh|node|python\d*|perl|ruby)\b/i,
		reason  : 'pipes content directly into an interpreter',
	},
	{
		pattern : /\b(?:sh|bash|zsh|dash|ksh)\s+-[a-z]*c\b|\bcmd(?:\.exe)?\s+\/c\b/i,
		reason  : 'executes a shell command string',
	},
	{
		pattern : /\b(?:base64\s+(?:-d|--decode)|atob\s*\(|Buffer\.from\s*\([^)]*['"]base64['"]|certutil\s+-decode)/i,
		reason  : 'decodes obfuscated base64 content',
	},
	{
		pattern : /\beval\s*\(|\bnew\s+Function\s*\(/i,
		reason  : 'evaluates dynamic code',
	},
	{
		pattern : /\bString\.fromCharCode\s*\(/i,
		reason  : 'obfuscates code at runtime',
	},
	{
		pattern : /\b(?:sudo|chown)\b/i,
		reason  : 'uses elevated privileges or changes ownership',
	},
	{
		pattern : /\brm\s+-[a-z]*r[a-z]*f\b|\bRemove-Item\b[^\n]*-Recurse\b|\bdel\s+\/[sq]\b/i,
		reason  : 'deletes files recursively',
	},
	{
		pattern : /(?:\.ssh\/|id_rsa|\.npmrc|\.aws\/|AWS_(?:ACCESS|SECRET)|GITHUB_TOKEN|NPM_TOKEN|security\s+find-generic-password)/i,
		reason  : 'references credentials or sensitive files',
	},
	{
		pattern : /\b(?:npm|pnpm|yarn|bun)\s+(?:install|i|add|exec|dlx)\b/i,
		reason  : 'installs or executes another package',
	},
]

const MEDIUM_RISK_PATTERNS: PatternRule[] = [
	{
		pattern : /\bnode\s+-e\b|\bpython\d*\s+-c\b|\b(?:ruby|perl)\s+-e\b/i,
		reason  : 'executes inline code',
	},
	{
		pattern : /\b(?:child_process|execSync|execFileSync|execFile|spawnSync)\b/i,
		reason  : 'spawns child processes',
	},
	{
		pattern : /(?:&&|\|\||;|`|\$\()/,
		reason  : 'chains or substitutes shell commands',
	},
	{
		pattern : /\b(?:chmod|kill|pkill|launchctl|systemctl|crontab)\b/i,
		reason  : 'modifies system state or permissions',
	},
	{
		pattern : /(?:process\.env|\$[A-Z_]{3,}|%[A-Z_]+%)/,
		reason  : 'reads environment variables',
	},
	{
		pattern : /(?:\/tmp\/|\/var\/tmp\/|\.local\/bin|AppData\\)/i,
		reason  : 'accesses temporary or user-level directories',
	},
	{
		pattern : /\b(?:powershell|pwsh)\b/i,
		reason  : 'invokes PowerShell',
	},
	{
		pattern : /(?:writeFileSync|writeFile\s*\(|createWriteStream)/,
		reason  : 'writes files during a lifecycle script',
	},
	{
		pattern : /\b(?:git\s+clone|tar\s+-x|unzip)\b/i,
		reason  : 'downloads or extracts archives',
	},
]

export const analyzeInstallScript = ( entry: LifecycleScriptEntry ): InstallScriptRisk => {

	const reasons = new Set<string>()
	reasons.add( PHASE_REASONS[entry.script] || 'runs during the npm lifecycle' )

	let risk: ScriptRiskLevel = 'low'

	for ( const rule of HIGH_RISK_PATTERNS ) {

		if ( rule.pattern.test( entry.command ) ) {

			risk = 'high'
			reasons.add( rule.reason )

		}

	}

	for ( const rule of MEDIUM_RISK_PATTERNS ) {

		if ( rule.pattern.test( entry.command ) ) {

			if ( risk === 'low' ) risk = 'medium'
			reasons.add( rule.reason )

		}

	}

	return {
		...entry,
		risk,
		reasons : [ ...reasons ],
	}

}

export const analyzeInstallScripts = ( data: SiziumResponse ): InstallScriptsAnalysis => {

	const scripts                                        = getInstallScriptEntries( data ).map( analyzeInstallScript )
	const riskBreakdown: Record<ScriptRiskLevel, number> = {
		low    : 0,
		medium : 0,
		high   : 0,
	}

	let risk: RiskLevel = scripts.length === 0 ? 'none' : 'low'

	for ( const script of scripts ) {

		riskBreakdown[script.risk] += 1
		if ( RISK_ORDER[script.risk] > RISK_ORDER[risk] ) risk = script.risk

	}

	scripts.sort( ( a, b ) => {

		const riskDifference = RISK_ORDER[b.risk] - RISK_ORDER[a.risk]
		if ( riskDifference !== 0 ) return riskDifference
		if ( a.level !== b.level ) return a.level - b.level
		const packageComparison = a.package.localeCompare( b.package )
		if ( packageComparison !== 0 ) return packageComparison
		return a.script.localeCompare( b.script )

	} )

	return {
		risk,
		scripts,
		totalScripts        : scripts.length,
		packagesWithScripts : new Set( scripts.map( script => script.package ) ).size,
		riskBreakdown,
	}

}
