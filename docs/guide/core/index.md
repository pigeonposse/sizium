# @sizium/core

The core engine of Sizium, without the CLI. Use it when you want to inspect npm packages from your own JavaScript or TypeScript library, tool, or bot.

It resolves package metadata, walks the full dependency tree, and returns the same `SiziumResponse` used by the CLI, REST API, and web app.

## Installation

::: code-group

```bash [npm]
npm install @sizium/core
```

```bash [pnpm]
pnpm install @sizium/core
```

```bash [yarn]
yarn add @sizium/core
```

```bash [bun]
bun add @sizium/core
```

```bash [deno]
deno add @sizium/core
```

:::

## Usage

```js twoslash
import { Sizium } from '@sizium/core'

// Remote package
const pkg  = new Sizium('chalk@5.4.1')
const data = await pkg.get()

console.log(data.size)        // total size in bytes
console.log(data.sizeMB)      // total size in MB
console.log(data.packageNum)  // packages in the tree
```

```js twoslash
import { Sizium } from '@sizium/core'

// Local directory or package.json
const local = new Sizium('./')
const info  = await local.get()

console.log(info.sizeMB)
```

### Shortcut helper

```js
import { getPackageSize } from '@sizium/core'

const data = await getPackageSize('@sveltejs/kit')
console.log(data.sizeMB, 'MB')
```

### Specialized classes

For more control you can import the lower-level classes directly:

```js
import { SiziumRegistry } from '@sizium/core/registry'
import { SiziumLocal }    from '@sizium/core/local'

// Only npm registry packages (no local file access)
const remote = await new SiziumRegistry('react@18').get()

// Only local paths, files, URLs, or JSON strings
const local  = await new SiziumLocal('./package.json').get()
```

`SiziumFilter` is also exported if you want to sort or filter a response yourself:

```js
import { FILTER_TYPE, SiziumFilter } from '@sizium/core'

const filter = new SiziumFilter(data)
filter.run({ sort: FILTER_TYPE.SIZE, filter: 'rollup' })
```

## Why `@sizium/core`?

- Smaller install than `sizium` when you only need the library.
- Works in Node.js and in browsers (remote registry input).
- No CLI dependencies.

## More

- [What is Sizium?](/guide/)
- [API reference](/guide/core/api)
- [`sizium` library + CLI](/guide/lib/)
- [NPM package](https://www.npmjs.com/package/@sizium/core)

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@sizium/core)
