import { z } from 'zod'

import type { DependencyTreeNode } from './tree'

export const sizeInfoSchema = z.object( {
	bytes : z.number(),
	kb    : z.number(),
	mb    : z.number(),
} )

export const moduleInfoSchema = z.object( {
	esm      : z.boolean(),
	commonjs : z.boolean(),
	types    : z.boolean(),
} )

export const dependencyRangeSchema = z.object( {
	name  : z.string(),
	range : z.string(),
} )

export const lifecycleScriptEntrySchema = z.object( {
	package : z.string(),
	name    : z.string(),
	version : z.string(),
	level   : z.number(),
	script  : z.string(),
	command : z.string(),
} )

export const scriptRiskLevelSchema = z.enum( [
	'low',
	'medium',
	'high',
] )

export const riskLevelSchema = z.enum( [
	'none',
	'low',
	'medium',
	'high',
] )

export const installScriptRiskSchema = lifecycleScriptEntrySchema.extend( {
	risk    : scriptRiskLevelSchema,
	reasons : z.array( z.string() ),
} )

export const packageSummarySchema = z.object( {
	id        : z.string(),
	name      : z.string(),
	version   : z.string(),
	sizeBytes : z.number(),
	license   : z.string().optional(),
	level     : z.number(),
	module    : moduleInfoSchema,
} )

export const dependencyTreeNodeSchema: z.ZodType<DependencyTreeNode> = z.lazy( () => z.object( {
	id           : z.string(),
	name         : z.string(),
	version      : z.string(),
	sizeBytes    : z.number(),
	license      : z.string().optional(),
	module       : moduleInfoSchema,
	level        : z.number(),
	dependencies : z.array( dependencyTreeNodeSchema ),
	truncated    : z.boolean().optional(),
	cycle        : z.boolean().optional(),
} ) )

export const inspectPackageOutputSchema = z.object( {
	id          : z.string(),
	name        : z.string(),
	version     : z.string(),
	description : z.string().optional(),
	license     : z.string().optional(),
	size        : sizeInfoSchema,
	packageNum  : z.number(),
	module      : moduleInfoSchema,
	author      : z.object( {
		name : z.string(),
		url  : z.string(),
	} ).optional(),
	urls : z.object( {
		npm        : z.string(),
		homepage   : z.string().optional(),
		repository : z.string().optional(),
		funding    : z.string().optional(),
		unpkg      : z.string().optional(),
	} ),
	directDependencies         : z.array( dependencyRangeSchema ),
	devDependenciesCount       : z.number(),
	installScripts             : z.array( lifecycleScriptEntrySchema ),
	installScriptsCount        : z.number(),
	packagesWithInstallScripts : z.number(),
	dependencyTree             : dependencyTreeNodeSchema.optional(),
	treeTruncated              : z.boolean(),
	treeNodeCount              : z.number(),
	packages                   : z.array( packageSummarySchema ).optional(),
} )

export const comparePackagesOutputSchema = z.object( {
	total     : z.number(),
	succeeded : z.number(),
	failed    : z.number(),
	results   : z.array( z.object( {
		input                   : z.string(),
		ok                      : z.boolean(),
		id                      : z.string().optional(),
		name                    : z.string().optional(),
		version                 : z.string().optional(),
		size                    : sizeInfoSchema.optional(),
		packageNum              : z.number().optional(),
		module                  : moduleInfoSchema.optional(),
		license                 : z.string().optional(),
		directDependenciesCount : z.number().optional(),
		installScriptsCount     : z.number().optional(),
		risk                    : riskLevelSchema.optional(),
		rank                    : z.number().optional(),
		error                   : z.string().optional(),
	} ) ),
	ranking : z.array( z.object( {
		rank      : z.number(),
		id        : z.string(),
		name      : z.string(),
		version   : z.string(),
		sizeBytes : z.number(),
		sizeKB    : z.number(),
		sizeMB    : z.number(),
	} ) ),
} )

export const inspectPackageJsonOutputSchema = z.object( {
	source      : z.string(),
	id          : z.string(),
	name        : z.string(),
	version     : z.string(),
	description : z.string().optional(),
	license     : z.string().optional(),
	size        : sizeInfoSchema,
	packageNum  : z.number(),
	module      : moduleInfoSchema,
	author      : z.object( {
		name : z.string(),
		url  : z.string(),
	} ).optional(),
	dependencies         : z.array( dependencyRangeSchema ),
	devDependencies      : z.array( dependencyRangeSchema ),
	peerDependencies     : z.array( dependencyRangeSchema ),
	optionalDependencies : z.array( dependencyRangeSchema ),
	scripts              : z.array( z.object( {
		name    : z.string(),
		command : z.string(),
	} ) ),
	installScripts             : z.array( lifecycleScriptEntrySchema ),
	installScriptsCount        : z.number(),
	packagesWithInstallScripts : z.number(),
	dependencyTree             : dependencyTreeNodeSchema.optional(),
	treeTruncated              : z.boolean(),
	treeNodeCount              : z.number(),
	packages                   : z.array( packageSummarySchema ).optional(),
} )

export const detectInstallScriptsOutputSchema = z.object( {
	id                         : z.string(),
	source                     : z.string(),
	size                       : sizeInfoSchema,
	packageNum                 : z.number(),
	risk                       : riskLevelSchema,
	hasInstallScripts          : z.boolean(),
	totalScripts               : z.number(),
	packagesWithInstallScripts : z.number(),
	riskBreakdown              : z.object( {
		low    : z.number(),
		medium : z.number(),
		high   : z.number(),
	} ),
	installScripts : z.array( installScriptRiskSchema ),
} )

export const searchPackageOutputSchema = z.object( {
	query    : z.string(),
	total    : z.number(),
	resolved : z.object( {
		name               : z.string(),
		version            : z.string(),
		requestedVersion   : z.string(),
		description        : z.string().optional(),
		license            : z.string().optional(),
		deprecated         : z.boolean(),
		deprecationMessage : z.string().optional(),
		unpackedSizeBytes  : z.number().optional(),
		distTags           : z.record( z.string(), z.string() ),
		versionCount       : z.number(),
	} ).nullable(),
	results : z.array( z.object( {
		name        : z.string(),
		version     : z.string(),
		description : z.string().optional(),
		keywords    : z.array( z.string() ),
		license     : z.string().optional(),
		date        : z.string().optional(),
		publisher   : z.string().optional(),
		links       : z.object( {
			npm        : z.string(),
			homepage   : z.string().optional(),
			repository : z.string().optional(),
			bugs       : z.string().optional(),
		} ),
		score : z.number(),
	} ) ),
} )
