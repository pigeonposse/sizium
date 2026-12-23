# Sizium Library

`sizium` brings the library **and** the CLI in one package. Use it from Node.js, a script, or your terminal to find the true size of any local or remote npm package — including its dependencies.

## Installation

::: code-group

```bash [npm]
npm install sizium
```

```bash [pnpm]
pnpm install sizium
```

```bash [yarn]
yarn add sizium
```

```bash [bun]
bun add sizium
```

```bash [deno]
deno add sizium
```

:::

## Quick start

```js twoslash
import { Sizium } from 'sizium'

const pkg  = new Sizium('chalk@5.4.1')
const data = await pkg.get()

console.log(data.size)        // total size in bytes
console.log(data.sizeMB)      // total size in MB
console.log(data.packageNum)  // number of packages in the tree
console.log(data.packages[0]) // details of the main package
```

### Local packages

```js twoslash
import { Sizium } from 'sizium'

// Read a package.json file or a directory containing one
const pkg  = new Sizium('./package.json')
const data = await pkg.get()

console.log(data.size)
```

You can also pass a URL to a remote `package.json` or a raw JSON string:

```js
await new Sizium('https://raw.githubusercontent.com/pigeonposse/sizium/main/packages/lib/package.json').get()
await new Sizium(JSON.stringify({ name: 'my-package', version: '1.0.0' })).get()
```

### Version ranges

Sizium understands semantic versioning, so you can inspect a specific version or let it pick the best match:

```js
await new Sizium('react@18').get()       // latest 18.x
await new Sizium('react@18.2.0').get()   // exact version
await new Sizium('react@^18.2.0').get()  // range
await new Sizium('react').get()          // latest
```

## CLI usage

The `sizium` binary is included in this package. You can also install the standalone binary with Homebrew on macOS:

```bash
brew tap pigeonposse/sizium
brew install sizium
```

```bash
# Human-readable summary (flag or positional input)
sizium -i clippium
sizium clippium

# Compare multiple packages
sizium clippium,sizium
sizium -i clippium,sizium

# Output only the total size
sizium -i clippium --res size

# JSON output for scripts and automation
sizium clippium,sizium --res json

# Compact info or full table
sizium -i clippium --res info
sizium -i clippium --res all
```

Use `--help` to see every option, including `--time` to measure execution time.

## Result shape

`pkg.get()` returns a `SiziumResponse`:

```ts
{
  id: 'chalk',
  packageNum: 1,
  size: 56180,       // bytes
  sizeKB: 56.18,
  sizeMB: 0.05618,
  packages: [
    {
      id: 'chalk@6.0.1',
      name: 'chalk',
      version: '6.0.1',
      unpackedSize: 56180,
      unpackedSizeKB: 56.18,
      unpackedSizeMB: 0.05618,
      isESM: true,
      isCommonJS: false,
      types: false,
      license: 'MIT',
      level: 0,
      // ...links, dependencies, install scripts, author...
    },
  ],
}
```

## More

- [What is Sizium?](/guide/) — overview, input formats, and use cases
- [API reference](/guide/lib/api) — full generated API documentation
- [Web app guide](/guide/web) — visual inspection in the browser
- [CLI package](/guide/cli/) — details for `@sizium/cli`
- [Core library](/guide/core/) — library without the CLI
- [NPM package](https://www.npmjs.com/package/sizium)

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/sizium)
