# @sizium/mcp

MCP (Model Context Protocol) server for Sizium. Let AI agents and IDEs inspect npm packages **before installing them**: total size, dependency tree, module format, license, install scripts and install-script risk.

**Safe by design:** tools only read npm registry metadata or local `package.json` files. They never install or execute packages.

## Installation

::: code-group

```bash [npm]
npm install @sizium/mcp
```

```bash [pnpm]
pnpm add @sizium/mcp
```

```bash [yarn]
yarn add @sizium/mcp
```

```bash [bun]
bun add @sizium/mcp
```

```bash [deno]
deno add @sizium/mcp
```

:::

## Tools

| Tool | What it does |
| --- | --- |
| `inspect_package` | Inspect an npm package: total size, dependency tree, module format, TypeScript types, license, direct dependencies and lifecycle install scripts. |
| `compare_packages` | Compare several npm packages by total size and metadata, with a size ranking. |
| `inspect_package_json` | Analyze a local `package.json` (file or directory), a remote `package.json` URL, or an inline JSON string. |
| `detect_install_scripts` | Scan a package (including all transitive dependencies) or a package source for lifecycle scripts and flag risk signals such as network downloads, shell piping, base64/eval obfuscation and credential access. |
| `search_package` | Search the npm registry and resolve package name/version specs (for example `chalk@5`, `zod@^4`, `@scope/pkg@1.2.0`). |

Every tool returns structured content (`structuredContent`) plus a JSON text copy, and declares an output JSON Schema.

## MCP client configuration (stdio)

```json
{
  "mcpServers": {
    "sizium": {
      "command": "npx",
      "args": ["-y", "@sizium/mcp"]
    }
  }
}
```

Using pnpm:

```json
{
  "mcpServers": {
    "sizium": {
      "command": "pnpm",
      "args": ["dlx", "@sizium/mcp"]
    }
  }
}
```

The default transport is `stdio`.

## HTTP transport

```bash
npx -y @sizium/mcp --http --port 1313
# Endpoint: http://127.0.0.1:1313/mcp
```

Options: `--transport <stdio|http>`, `--stdio`, `--http`, `--host <host>`, `--port <port>`, `--path <path>`, `-h/--help`, `-v/--version`.

Environment variables: `SIZIUM_MCP_TRANSPORT`, `SIZIUM_MCP_HOST`, `SIZIUM_MCP_PORT`, `SIZIUM_MCP_PATH`.

HTTP mode binds to localhost by default. If you expose it remotely, add your own authentication and origin checks.

## Library usage

```js
import {
  createSiziumMcpServer,
  inspectPackage,
  startHttpServer,
  startStdioServer,
} from '@sizium/mcp'

// Use tool functions directly
const info = await inspectPackage( { package: 'chalk@5' } )
console.log( info.size, info.installScripts )

// Start the MCP server over stdio
await startStdioServer()

// Or over Streamable HTTP
const running = await startHttpServer( { port: 1313 } )
console.log( running.url )
// later: await running.close()
```

## Tool inputs

### `inspect_package`

- `package` (string, required): npm package spec, optionally with version/range.
- `version` (string, optional): version/range when not in `package`.
- `includeTree` (boolean, optional): include nested dependency tree. Default `true`.
- `maxDepth` (number, optional): tree depth limit. Default `8`, max `30`.
- `maxNodes` (number, optional): tree node limit. Default `500`, max `5000`.
- `includePackages` (boolean, optional): include a compact summary of every package. Default `false`.

### `compare_packages`

- `packages` (string[], required): 1 to 10 npm package specs to compare.

### `inspect_package_json`

- `source` (string, required): path to a `package.json` or directory, an `http(s)` URL to a `package.json`, or an inline JSON string.
- `includeTree`, `maxDepth`, `maxNodes`, `includePackages`: same as `inspect_package`.

### `detect_install_scripts`

- `package` (string, optional): npm package spec.
- `version` (string, optional): version/range when not in `package`.
- `source` (string, optional): package.json path, directory, URL or inline JSON string. Provide either `package` or `source`, not both.

### `search_package`

- `query` (string, required): search text or package spec to resolve.
- `limit` (number, optional): 1 to 25 results. Default `10`.

## Notes about risk detection

`detect_install_scripts` uses heuristic pattern matching to flag common risk signals. A `low` result does not guarantee a script is safe, and a `high` result is a prompt for review.

## More

- ☀️ [Core](https://docs.sizium.pigeonposse.com/guide/core)
- 📚 [Library + CLI](https://docs.sizium.pigeonposse.com/guide/lib/)
- 📦 [NPM package](https://www.npmjs.com/package/@sizium/mcp)

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@sizium/mcp)
