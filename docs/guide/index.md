# What is Sizium?

**Sizium tells you how big an npm package really is once installed.**

Package pages on npm show a download size or a rough unpacked size for a single tarball. That is only part of the story: when you install a package, npm also installs all of its dependencies. Sizium walks that whole tree and adds everything up, so you can answer questions such as:

- How much disk space will `express` or `next` actually take?
- Which dependency is responsible for most of the size?
- Does a package ship install scripts or lack TypeScript types?
- Is this package ESM, CommonJS, or both?

![Sizium CLI help](/cli-help.png)

## Why use Sizium?

- **Real footprint**: total unpacked size of the package and every dependency, in bytes, KB, and MB.
- **Full dependency breakdown**: each package's size, share of the tree, dependency level, module type, license, author, links, and install scripts.
- **Flexible inputs**: package names, version ranges, local projects, `package.json` files, URLs, or raw JSON strings.
- **Use it your way**: a modern web app, a CLI, a JavaScript/TypeScript library, or a REST API.
- **Open source and free**: MIT licensed, with no account or API key required.

## Try it in 10 seconds

### Web app

Open **[sizium.pigeonposse.com](https://sizium.pigeonposse.com)** and search for any package name (for example `chalk`, `react@18`, or `@sveltejs/kit`).

The web app shows a summary, the full dependency table, sorting, filtering, and direct links to each package. [Learn more about the web app](/guide/web).

### CLI

Run Sizium without installing anything:

::: code-group
```bash [npm]
npx sizium --help
```
```bash [pnpm]
pnpx sizium --help
```
```bash [yarn]
yarn dlx sizium --help
```
```bash [bun]
bunx sizium --help
```
```bash [deno]
deno run -A npm:sizium --help
```
:::

Then inspect a package:

```bash
# Summary of a remote package
npx sizium -i clippium

# Positional shorthand (same as --input)
npx sizium clippium

# Compare packages by separating them with commas
npx sizium clippium,sizium
npx sizium -i clippium,sizium

# Pick a specific version or range
npx sizium -i react@18

# Inspect your current local project
npx sizium -i ./
```

### JavaScript / TypeScript library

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

```js
import { Sizium } from 'sizium'

// Remote package (optionally with a version or range)
const pkg = new Sizium('chalk@5.4.1')
const data = await pkg.get()

console.log(data.size, 'bytes')
console.log(data.packageNum, 'packages installed')

// Local project
const local = new Sizium('./package.json')
const localData = await local.get()
```

### REST API

Every Sizium feature is also available over HTTP. The quickest way to run your own server is with `@sizium/node-server`:

```bash
npx @sizium/node-server
curl "http://localhost:1312/size?input=chalk"
```

Or create your own API with `@sizium/api`. See the [REST API guide](/guide/api) and [node server guide](/guide/node-server).

## How it works

1. **You provide an input** — a package name, version range, local path, URL to a `package.json`, or a JSON string.
2. **Sizium reads the package metadata** — for remote packages it queries the npm registry; for local inputs it reads the package file and resolves its dependencies.
3. **The dependency tree is resolved** — direct and transitive dependencies are collected once, with duplicates handled.
4. **Sizes are added up** — every package contributes its unpacked size, giving you the total tree size and per-package percentages.

> Sizium uses the package metadata published on npm (`dist.unpackedSize`). It does **not** download or execute the packages on your machine, so it is fast and safe to run.

## Accepted inputs

| Input | Example | What happens |
| ----- | ------- | ------------ |
| Package name | `chalk` | Resolves the latest version from npm |
| Name + version/range | `react@18`, `vite@^8` | Picks the best matching version |
| Scoped package | `@sveltejs/kit` | Works like any other package |
| Local directory | `./`, `/path/to/project` | Reads its `package.json` |
| Local file | `./package.json` | Reads the given package file |
| Remote `package.json` URL | `https://example.com/package.json` | Fetches and parses it |
| JSON string | `{"name":"my-pkg",...}` | Parses it directly |

## Ways to use Sizium

| Package | Best for |
| ------- | -------- |
| [`sizium`](/guide/lib/) | Library + CLI in a single install |
| [`@sizium/core`](/guide/core/) | Lightweight library inside your own project |
| [`@sizium/cli`](/guide/cli/) | Command line usage |
| [`@sizium/api`](/guide/api/) | Embedding the REST API in your own server |
| [`@sizium/api-client`](/guide/api-client/) | Typed client for the REST API |
| [`@sizium/node-server`](/guide/node-server/) | Ready-to-run Node.js API server |
| [Web app](https://sizium.pigeonposse.com) | Visual inspection in your browser |

## Common use cases

- **Bundle and install budget checks** before adding a new dependency.
- **Comparing alternatives** (for example, two HTTP clients or two date libraries).
- **Dependency audits** — spotting heavy transitive dependencies, missing types, or install scripts.
- **Teaching and documentation** — showing what a real npm dependency tree looks like.
- **CI checks** — running Sizium locally or through the API to track package size over time.

## Frequently asked questions

**Does Sizium install the packages it measures?**  
No. It reads metadata from the npm registry (or local files) and never runs package code.

**What does "size" mean?**  
It is the unpacked size in bytes summed across the package and all its dependencies, as reported by npm metadata.

**Does it work offline?**  
Local inputs work offline. Remote packages need access to `registry.npmjs.org`.

**Is it free?**  
Yes. Sizium is open source under the MIT license.

**Can I share a result?**  
Yes. The web app stores your search, filter, and sort in the URL, so you can copy the link and share it.

## Next steps

- [Library guide](/guide/lib/)
- [CLI guide](/guide/cli/)
- [Web app guide](/guide/web)
- [REST API guide](/guide/api/)
- [Core library](/guide/core/)
