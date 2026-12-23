# `@sizium/mcp` - API documentation

## Functions

### analyzeInstallScript()

```ts
function analyzeInstallScript(entry: LifecycleScriptEntry): InstallScriptRisk
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `entry` | [`LifecycleScriptEntry`](#lifecyclescriptentry) |

#### Returns

[`InstallScriptRisk`](#installscriptrisk)

***

### analyzeInstallScripts()

```ts
function analyzeInstallScripts(data: SiziumResponse): InstallScriptsAnalysis
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | `SiziumResponse` |

#### Returns

[`InstallScriptsAnalysis`](#installscriptsanalysis)

***

### buildDependencyTree()

```ts
function buildDependencyTree(data: SiziumResponse, options: {
  maxDepth: number;
  maxNodes: number;
 }): DependencyTreeResult
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | `SiziumResponse` |
| `options` | `object` |
| `options.maxDepth`? | `number` |
| `options.maxNodes`? | `number` |

#### Returns

[`DependencyTreeResult`](#dependencytreeresult)

***

### comparePackages()

```ts
function comparePackages(input: ComparePackagesInput): Promise<ComparePackagesResult>
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | [`ComparePackagesInput`](#comparepackagesinput) |

#### Returns

`Promise`\<[`ComparePackagesResult`](#comparepackagesresult)\>

***

### createSiziumMcpServer()

```ts
function createSiziumMcpServer(options?: SiziumMcpServerOptions): McpServer
```

Create a fresh Sizium MCP server with all Sizium tools registered.

The returned server is not connected to any transport yet. Pass it to
`StdioServerTransport`, `StreamableHTTPServerTransport`, or an in-memory
transport in tests.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options`? | [`SiziumMcpServerOptions`](#siziummcpserveroptions) | Optional server implementation metadata and instructions. |

#### Returns

`McpServer`

Configured MCP server instance.

***

### detectInstallScripts()

```ts
function detectInstallScripts(input: DetectInstallScriptsInput): Promise<DetectInstallScriptsResult>
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | [`DetectInstallScriptsInput`](#detectinstallscriptsinput) |

#### Returns

`Promise`\<[`DetectInstallScriptsResult`](#detectinstallscriptsresult)\>

***

### fetchPackument()

```ts
function fetchPackument(name: string): Promise<null | RegistryPackument>
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `name` | `string` |

#### Returns

`Promise`\<`null` \| [`RegistryPackument`](#registrypackument)\>

***

### inspectPackage()

```ts
function inspectPackage(input: InspectPackageInput): Promise<InspectPackageResult>
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | [`InspectPackageInput`](#inspectpackageinput) |

#### Returns

`Promise`\<[`InspectPackageResult`](#inspectpackageresult)\>

***

### inspectPackageJson()

```ts
function inspectPackageJson(input: InspectPackageJsonInput): Promise<InspectPackageJsonResult>
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | [`InspectPackageJsonInput`](#inspectpackagejsoninput) |

#### Returns

`Promise`\<[`InspectPackageJsonResult`](#inspectpackagejsonresult)\>

***

### loadPackageJson()

```ts
function loadPackageJson(source: string, options: {
  cwd: string;
 }): Promise<{
  raw: RawPackageJson;
  source: string;
}>
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `source` | `string` |
| `options` | `object` |
| `options.cwd`? | `string` |

#### Returns

`Promise`\<\{
  `raw`: [`RawPackageJson`](#rawpackagejson);
  `source`: `string`;
 \}\>

| Name | Type |
| ------ | ------ |
| `raw` | [`RawPackageJson`](#rawpackagejson) |
| `source` | `string` |

***

### parsePackageSpec()

```ts
function parsePackageSpec(input: string, versionArg?: string): PackageSpec
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | `string` |
| `versionArg`? | `string` |

#### Returns

[`PackageSpec`](#packagespec)

***

### registerComparePackagesTool()

```ts
function registerComparePackagesTool(server: McpServer): void
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `server` | `McpServer` |

#### Returns

`void`

***

### registerDetectInstallScriptsTool()

```ts
function registerDetectInstallScriptsTool(server: McpServer): void
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `server` | `McpServer` |

#### Returns

`void`

***

### registerInspectPackageJsonTool()

```ts
function registerInspectPackageJsonTool(server: McpServer): void
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `server` | `McpServer` |

#### Returns

`void`

***

### registerInspectPackageTool()

```ts
function registerInspectPackageTool(server: McpServer): void
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `server` | `McpServer` |

#### Returns

`void`

***

### registerSearchPackageTool()

```ts
function registerSearchPackageTool(server: McpServer): void
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `server` | `McpServer` |

#### Returns

`void`

***

### resolveRegistryPackage()

```ts
function resolveRegistryPackage(name: string, requestedVersion?: string): Promise<null | ResolvedRegistryPackage>
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `name` | `string` |
| `requestedVersion`? | `string` |

#### Returns

`Promise`\<`null` \| [`ResolvedRegistryPackage`](#resolvedregistrypackage)\>

***

### resolveVersionFromPackument()

```ts
function resolveVersionFromPackument(packument: RegistryPackument, requested?: string): undefined | string
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `packument` | [`RegistryPackument`](#registrypackument) |
| `requested`? | `string` |

#### Returns

`undefined` \| `string`

***

### searchNpmRegistry()

```ts
function searchNpmRegistry(text: string, limit: number): Promise<{
  results: RegistrySearchResultItem[];
  total: number;
}>
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `text` | `string` |
| `limit` | `number` |

#### Returns

`Promise`\<\{
  `results`: [`RegistrySearchResultItem`](#registrysearchresultitem)[];
  `total`: `number`;
 \}\>

| Name | Type |
| ------ | ------ |
| `results` | [`RegistrySearchResultItem`](#registrysearchresultitem)[] |
| `total` | `number` |

***

### searchPackage()

```ts
function searchPackage(input: SearchPackageInput): Promise<SearchPackageResult>
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | [`SearchPackageInput`](#searchpackageinput) |

#### Returns

`Promise`\<[`SearchPackageResult`](#searchpackageresult)\>

***

### startHttpServer()

```ts
function startHttpServer(options?: HttpMcpServerOptions): Promise<RunningHttpServer>
```

Start the Sizium MCP server over Streamable HTTP (Node.js `http`).

Sessions are managed in memory. Bind to localhost by default; if you expose
the server remotely, add your own authentication and origin checks.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options`? | [`HttpMcpServerOptions`](#httpmcpserveroptions) | HTTP server and MCP server options. |

#### Returns

`Promise`\<[`RunningHttpServer`](#runninghttpserver)\>

Running server handle with its URL and close function.

***

### startStdioServer()

```ts
function startStdioServer(options?: SiziumMcpServerOptions): Promise<McpServer>
```

Start the Sizium MCP server over stdio.

In stdio mode, stdout is reserved for MCP JSON-RPC messages. Never write
logs to stdout from tools or server code.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options`? | [`SiziumMcpServerOptions`](#siziummcpserveroptions) | Optional server implementation metadata and instructions. |

#### Returns

`Promise`\<`McpServer`\>

Connected MCP server instance.

***

### toPackageSpec()

```ts
function toPackageSpec(spec: PackageSpec): string
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `spec` | [`PackageSpec`](#packagespec) |

#### Returns

`string`

***

### toPackageSummary()

```ts
function toPackageSummary(pkg: PackageInfo): PackageSummary
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `pkg` | `PackageInfo` |

#### Returns

[`PackageSummary`](#packagesummary)

## Type Aliases

### ComparePackagesInput

```ts
type ComparePackagesInput: {
  packages: string[];
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `packages` | `string`[] |

***

### ComparePackagesItem

```ts
type ComparePackagesItem: {
  directDependenciesCount: number;
  error: string;
  id: string;
  input: string;
  installScriptsCount: number;
  license: string;
  module: ReturnType<typeof toModuleInfo>;
  name: string;
  ok: boolean;
  packageNum: number;
  rank: number;
  risk: RiskLevel;
  size: SizeInfo;
  version: string;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `directDependenciesCount`? | `number` |
| `error`? | `string` |
| `id`? | `string` |
| `input` | `string` |
| `installScriptsCount`? | `number` |
| `license`? | `string` |
| `module`? | `ReturnType`\<*typeof* `toModuleInfo`\> |
| `name`? | `string` |
| `ok` | `boolean` |
| `packageNum`? | `number` |
| `rank`? | `number` |
| `risk`? | [`RiskLevel`](#risklevel) |
| `size`? | [`SizeInfo`](#sizeinfo) |
| `version`? | `string` |

***

### ComparePackagesResult

```ts
type ComparePackagesResult: {
  failed: number;
  ranking: {
     id: string;
     name: string;
     rank: number;
     sizeBytes: number;
     sizeKB: number;
     sizeMB: number;
     version: string;
    }[];
  results: ComparePackagesItem[];
  succeeded: number;
  total: number;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `failed` | `number` |
| `ranking` | \{ `id`: `string`; `name`: `string`; `rank`: `number`; `sizeBytes`: `number`; `sizeKB`: `number`; `sizeMB`: `number`; `version`: `string`; \}[] |
| `results` | [`ComparePackagesItem`](#comparepackagesitem)[] |
| `succeeded` | `number` |
| `total` | `number` |

***

### DependencyRange

```ts
type DependencyRange: {
  name: string;
  range: string;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `name` | `string` |
| `range` | `string` |

***

### DependencyTreeNode

```ts
type DependencyTreeNode: {
  cycle: boolean;
  dependencies: DependencyTreeNode[];
  id: string;
  level: number;
  license: string;
  module: ModuleInfo;
  name: string;
  sizeBytes: number;
  truncated: boolean;
  version: string;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `cycle`? | `boolean` |
| `dependencies` | [`DependencyTreeNode`](#dependencytreenode)[] |
| `id` | `string` |
| `level` | `number` |
| `license`? | `string` |
| `module` | [`ModuleInfo`](#moduleinfo) |
| `name` | `string` |
| `sizeBytes` | `number` |
| `truncated`? | `boolean` |
| `version` | `string` |

***

### DependencyTreeResult

```ts
type DependencyTreeResult: {
  nodeCount: number;
  root: DependencyTreeNode;
  truncated: boolean;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `nodeCount` | `number` |
| `root` | [`DependencyTreeNode`](#dependencytreenode) |
| `truncated` | `boolean` |

***

### DetectInstallScriptsInput

```ts
type DetectInstallScriptsInput: {
  package: string;
  source: string;
  version: string;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `package`? | `string` |
| `source`? | `string` |
| `version`? | `string` |

***

### DetectInstallScriptsResult

```ts
type DetectInstallScriptsResult: {
  hasInstallScripts: boolean;
  id: string;
  installScripts: InstallScriptRisk[];
  packageNum: number;
  packagesWithInstallScripts: number;
  risk: RiskLevel;
  riskBreakdown: Record<ScriptRiskLevel, number>;
  size: ReturnType<typeof toSizeInfo>;
  source: string;
  totalScripts: number;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `hasInstallScripts` | `boolean` |
| `id` | `string` |
| `installScripts` | [`InstallScriptRisk`](#installscriptrisk)[] |
| `packageNum` | `number` |
| `packagesWithInstallScripts` | `number` |
| `risk` | [`RiskLevel`](#risklevel) |
| `riskBreakdown` | `Record`\<[`ScriptRiskLevel`](#scriptrisklevel), `number`\> |
| `size` | `ReturnType`\<*typeof* `toSizeInfo`\> |
| `source` | `string` |
| `totalScripts` | `number` |

***

### HttpMcpServerOptions

```ts
type HttpMcpServerOptions: SiziumMcpServerOptions & {
  host: string;
  jsonResponse: boolean;
  maxBodyBytes: number;
  maxSessions: number;
  path: string;
  port: number;
};
```

#### Type declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `host`? | `string` | Host to bind. Defaults to 127.0.0.1 (local-only). |
| `jsonResponse`? | `boolean` | Return JSON responses instead of SSE streams. Defaults to true. |
| `maxBodyBytes`? | `number` | Maximum request body size in bytes. Defaults to 4 MiB. |
| `maxSessions`? | `number` | Maximum number of concurrent sessions. Defaults to 100. |
| `path`? | `string` | HTTP path for the MCP endpoint. Defaults to /mcp. |
| `port`? | `number` | Port to listen on. Use 0 for a random free port. Defaults to 1313. |

***

### InspectPackageInput

```ts
type InspectPackageInput: {
  includePackages: boolean;
  includeTree: boolean;
  maxDepth: number;
  maxNodes: number;
  package: string;
  version: string;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `includePackages`? | `boolean` |
| `includeTree`? | `boolean` |
| `maxDepth`? | `number` |
| `maxNodes`? | `number` |
| `package` | `string` |
| `version`? | `string` |

***

### InspectPackageJsonInput

```ts
type InspectPackageJsonInput: {
  includePackages: boolean;
  includeTree: boolean;
  maxDepth: number;
  maxNodes: number;
  source: string;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `includePackages`? | `boolean` |
| `includeTree`? | `boolean` |
| `maxDepth`? | `number` |
| `maxNodes`? | `number` |
| `source` | `string` |

***

### InspectPackageJsonResult

```ts
type InspectPackageJsonResult: {
  author: {
     name: string;
     url: string;
    };
  dependencies: ReturnType<typeof toDependencyList>;
  dependencyTree: ReturnType<typeof buildDependencyTree>["root"];
  description: string;
  devDependencies: ReturnType<typeof toDependencyList>;
  id: string;
  installScripts: ReturnType<typeof getInstallScriptEntries>;
  installScriptsCount: number;
  license: string;
  module: ReturnType<typeof toModuleInfo>;
  name: string;
  optionalDependencies: ReturnType<typeof toDependencyList>;
  packageNum: number;
  packages: PackageSummary[];
  packagesWithInstallScripts: number;
  peerDependencies: ReturnType<typeof toDependencyList>;
  scripts: ReturnType<typeof getRawScripts>;
  size: ReturnType<typeof toSizeInfo>;
  source: string;
  treeNodeCount: number;
  treeTruncated: boolean;
  version: string;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `author`? | \{ `name`: `string`; `url`: `string`; \} |
| `author.name` | `string` |
| `author.url` | `string` |
| `dependencies` | `ReturnType`\<*typeof* `toDependencyList`\> |
| `dependencyTree`? | `ReturnType`\<*typeof* [`buildDependencyTree`](#builddependencytree)\>\[`"root"`\] |
| `description`? | `string` |
| `devDependencies` | `ReturnType`\<*typeof* `toDependencyList`\> |
| `id` | `string` |
| `installScripts` | `ReturnType`\<*typeof* `getInstallScriptEntries`\> |
| `installScriptsCount` | `number` |
| `license`? | `string` |
| `module` | `ReturnType`\<*typeof* `toModuleInfo`\> |
| `name` | `string` |
| `optionalDependencies` | `ReturnType`\<*typeof* `toDependencyList`\> |
| `packageNum` | `number` |
| `packages`? | [`PackageSummary`](#packagesummary)[] |
| `packagesWithInstallScripts` | `number` |
| `peerDependencies` | `ReturnType`\<*typeof* `toDependencyList`\> |
| `scripts` | `ReturnType`\<*typeof* `getRawScripts`\> |
| `size` | `ReturnType`\<*typeof* `toSizeInfo`\> |
| `source` | `string` |
| `treeNodeCount` | `number` |
| `treeTruncated` | `boolean` |
| `version` | `string` |

***

### InspectPackageResult

```ts
type InspectPackageResult: {
  author: {
     name: string;
     url: string;
    };
  dependencyTree: ReturnType<typeof buildDependencyTree>["root"];
  description: string;
  devDependenciesCount: number;
  directDependencies: ReturnType<typeof toDependencyList>;
  id: string;
  installScripts: ReturnType<typeof getInstallScriptEntries>;
  installScriptsCount: number;
  license: string;
  module: ReturnType<typeof toModuleInfo>;
  name: string;
  packageNum: number;
  packages: PackageSummary[];
  packagesWithInstallScripts: number;
  size: ReturnType<typeof toSizeInfo>;
  treeNodeCount: number;
  treeTruncated: boolean;
  urls: {
     funding: string;
     homepage: string;
     npm: string;
     repository: string;
     unpkg: string;
    };
  version: string;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `author`? | \{ `name`: `string`; `url`: `string`; \} |
| `author.name` | `string` |
| `author.url` | `string` |
| `dependencyTree`? | `ReturnType`\<*typeof* [`buildDependencyTree`](#builddependencytree)\>\[`"root"`\] |
| `description`? | `string` |
| `devDependenciesCount` | `number` |
| `directDependencies` | `ReturnType`\<*typeof* `toDependencyList`\> |
| `id` | `string` |
| `installScripts` | `ReturnType`\<*typeof* `getInstallScriptEntries`\> |
| `installScriptsCount` | `number` |
| `license`? | `string` |
| `module` | `ReturnType`\<*typeof* `toModuleInfo`\> |
| `name` | `string` |
| `packageNum` | `number` |
| `packages`? | [`PackageSummary`](#packagesummary)[] |
| `packagesWithInstallScripts` | `number` |
| `size` | `ReturnType`\<*typeof* `toSizeInfo`\> |
| `treeNodeCount` | `number` |
| `treeTruncated` | `boolean` |
| `urls` | \{ `funding`: `string`; `homepage`: `string`; `npm`: `string`; `repository`: `string`; `unpkg`: `string`; \} |
| `urls.funding`? | `string` |
| `urls.homepage`? | `string` |
| `urls.npm` | `string` |
| `urls.repository`? | `string` |
| `urls.unpkg`? | `string` |
| `version` | `string` |

***

### InstallScriptRisk

```ts
type InstallScriptRisk: LifecycleScriptEntry & {
  reasons: string[];
  risk: ScriptRiskLevel;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `reasons` | `string`[] |
| `risk` | [`ScriptRiskLevel`](#scriptrisklevel) |

***

### InstallScriptsAnalysis

```ts
type InstallScriptsAnalysis: {
  packagesWithScripts: number;
  risk: RiskLevel;
  riskBreakdown: Record<ScriptRiskLevel, number>;
  scripts: InstallScriptRisk[];
  totalScripts: number;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `packagesWithScripts` | `number` |
| `risk` | [`RiskLevel`](#risklevel) |
| `riskBreakdown` | `Record`\<[`ScriptRiskLevel`](#scriptrisklevel), `number`\> |
| `scripts` | [`InstallScriptRisk`](#installscriptrisk)[] |
| `totalScripts` | `number` |

***

### LifecycleScriptEntry

```ts
type LifecycleScriptEntry: {
  command: string;
  level: number;
  name: string;
  package: string;
  script: string;
  version: string;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `command` | `string` |
| `level` | `number` |
| `name` | `string` |
| `package` | `string` |
| `script` | `string` |
| `version` | `string` |

***

### ModuleInfo

```ts
type ModuleInfo: {
  commonjs: boolean;
  esm: boolean;
  types: boolean;
};
```

#### Type declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `commonjs` | `boolean` | Whether the package is CommonJS |
| `esm` | `boolean` | Whether the package is ESM |
| `types` | `boolean` | Whether the package ships TypeScript types |

***

### PackageSpec

```ts
type PackageSpec: {
  name: string;
  version: string | undefined;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `name` | `string` |
| `version` | `string` \| `undefined` |

***

### PackageSummary

```ts
type PackageSummary: {
  id: string;
  level: number;
  license: string;
  module: ModuleInfo;
  name: string;
  sizeBytes: number;
  version: string;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `id` | `string` |
| `level` | `number` |
| `license`? | `string` |
| `module` | [`ModuleInfo`](#moduleinfo) |
| `name` | `string` |
| `sizeBytes` | `number` |
| `version` | `string` |

***

### RawPackageJson

```ts
type RawPackageJson: {
  dependencies: Record<string, string>;
  description: string;
  devDependencies: Record<string, string>;
  license: unknown;
  name: string;
  optionalDependencies: Record<string, string>;
  peerDependencies: Record<string, string>;
  scripts: Record<string, string>;
  type: string;
  types: string;
  typings: string;
  version: string;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `dependencies`? | `Record`\<`string`, `string`\> |
| `description`? | `string` |
| `devDependencies`? | `Record`\<`string`, `string`\> |
| `license`? | `unknown` |
| `name`? | `string` |
| `optionalDependencies`? | `Record`\<`string`, `string`\> |
| `peerDependencies`? | `Record`\<`string`, `string`\> |
| `scripts`? | `Record`\<`string`, `string`\> |
| `type`? | `string` |
| `types`? | `string` |
| `typings`? | `string` |
| `version`? | `string` |

***

### RegistryPackument

```ts
type RegistryPackument: {
  description: string;
  dist-tags: Record<string, string>;
  license: unknown;
  name: string;
  versions: Record<string, RegistryVersionMetadata>;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `description`? | `string` |
| `dist-tags`? | `Record`\<`string`, `string`\> |
| `license`? | `unknown` |
| `name`? | `string` |
| `versions`? | `Record`\<`string`, [`RegistryVersionMetadata`](#registryversionmetadata)\> |

***

### RegistrySearchResultItem

```ts
type RegistrySearchResultItem: {
  date: string;
  description: string;
  keywords: string[];
  license: string;
  links: {
     bugs: string;
     homepage: string;
     npm: string;
     repository: string;
    };
  name: string;
  publisher: string;
  score: number;
  version: string;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `date`? | `string` |
| `description`? | `string` |
| `keywords` | `string`[] |
| `license`? | `string` |
| `links` | \{ `bugs`: `string`; `homepage`: `string`; `npm`: `string`; `repository`: `string`; \} |
| `links.bugs`? | `string` |
| `links.homepage`? | `string` |
| `links.npm` | `string` |
| `links.repository`? | `string` |
| `name` | `string` |
| `publisher`? | `string` |
| `score` | `number` |
| `version` | `string` |

***

### RegistryVersionMetadata

```ts
type RegistryVersionMetadata: {
  dependencies: Record<string, string>;
  deprecated: string | boolean;
  description: string;
  dist: {
     tarball: string;
     unpackedSize: number | string;
    };
  license: unknown;
  name: string;
  scripts: Record<string, string>;
  version: string;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `dependencies`? | `Record`\<`string`, `string`\> |
| `deprecated`? | `string` \| `boolean` |
| `description`? | `string` |
| `dist`? | \{ `tarball`: `string`; `unpackedSize`: `number` \| `string`; \} |
| `dist.tarball`? | `string` |
| `dist.unpackedSize`? | `number` \| `string` |
| `license`? | `unknown` |
| `name`? | `string` |
| `scripts`? | `Record`\<`string`, `string`\> |
| `version`? | `string` |

***

### ResolvedRegistryPackage

```ts
type ResolvedRegistryPackage: {
  deprecated: boolean;
  deprecationMessage: string;
  description: string;
  distTags: Record<string, string>;
  license: string;
  name: string;
  requestedVersion: string;
  unpackedSizeBytes: number;
  version: string;
  versionCount: number;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `deprecated` | `boolean` |
| `deprecationMessage`? | `string` |
| `description`? | `string` |
| `distTags` | `Record`\<`string`, `string`\> |
| `license`? | `string` |
| `name` | `string` |
| `requestedVersion` | `string` |
| `unpackedSizeBytes`? | `number` |
| `version` | `string` |
| `versionCount` | `number` |

***

### RiskLevel

```ts
type RiskLevel: "none" | "low" | "medium" | "high";
```

***

### RunningHttpServer

```ts
type RunningHttpServer: {
  close: () => Promise<void>;
  host: string;
  path: string;
  port: number;
  server: ReturnType<typeof createHttpServer>;
  url: string;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `close` | () => `Promise`\<`void`\> |
| `host` | `string` |
| `path` | `string` |
| `port` | `number` |
| `server` | `ReturnType`\<*typeof* `createHttpServer`\> |
| `url` | `string` |

***

### ScriptRiskLevel

```ts
type ScriptRiskLevel: Exclude<RiskLevel, "none">;
```

***

### SearchPackageInput

```ts
type SearchPackageInput: {
  limit: number;
  query: string;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `limit`? | `number` |
| `query` | `string` |

***

### SearchPackageResult

```ts
type SearchPackageResult: {
  query: string;
  resolved: ResolvedRegistryPackage | null;
  results: RegistrySearchResultItem[];
  total: number;
};
```

#### Type declaration

| Name | Type |
| ------ | ------ |
| `query` | `string` |
| `resolved` | [`ResolvedRegistryPackage`](#resolvedregistrypackage) \| `null` |
| `results` | [`RegistrySearchResultItem`](#registrysearchresultitem)[] |
| `total` | `number` |

***

### SizeInfo

```ts
type SizeInfo: {
  bytes: number;
  kb: number;
  mb: number;
};
```

#### Type declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `bytes` | `number` | Size in bytes |
| `kb` | `number` | Size in kilobytes (1000 bytes) |
| `mb` | `number` | Size in megabytes (1000000 bytes) |

***

### SiziumMcpServerOptions

```ts
type SiziumMcpServerOptions: {
  instructions: string;
  name: string;
  version: string;
};
```

#### Type declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `instructions`? | `string` | Optional instructions sent to MCP clients. |
| `name`? | `string` | Server implementation name sent to MCP clients. Defaults to the package name. |
| `version`? | `string` | Server implementation version sent to MCP clients. Defaults to the package version. |

## Variables

### DEFAULT\_INSTRUCTIONS

```ts
const DEFAULT_INSTRUCTIONS: string;
```
