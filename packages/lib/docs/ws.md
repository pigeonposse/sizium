## What is `sizium`?

`sizium` is an **open-source toolkit** that tells you how big an npm package really is once installed.

It reads package metadata from the npm registry (or from a local project) and adds up the unpacked size of every package in the tree.

**Highlights**

- **True total size** of a package and all of its dependencies, in bytes, KB, and MB.
- **Dependency inspector** with sorting, filtering, module type, TypeScript types, licenses, links, and install script detection.
- **Flexible inputs**: package names, version ranges, scoped packages, local paths, `package.json` files, URLs, and JSON strings.
- **Four ways to use it**: library, CLI, REST API, and a modern web app.
- **Safe by design**: it reads metadata and never installs or executes packages.
- **Open source and free** under the MIT license.

**Library** usage:

```js
import { Sizium } from 'sizium'

// Get size from a remote package (optionally with a version or range)
const pkg  = new Sizium('chalk@5.4.1')
const data = await pkg.get()

console.log(data.size)        // total size in bytes
console.log(data.packageNum)  // packages installed
console.log(data.packages)    // details for every package
```

```js
import { Sizium } from 'sizium'

// Get size from a local project
const pkg  = new Sizium('./package.json')
const data = await pkg.get()

console.log(data.sizeMB)
```

**CLI** usage:

```bash
sizium -i chalk
sizium -i react@18 --res json
```

**Web app**: [sizium.pigeonposse.com](https://sizium.pigeonposse.com) — search any package and inspect the full dependency tree visually.

**REST API**:

```bash
npx @sizium/node-server
curl "http://localhost:1312/size?input=chalk"
```

Learn more in the [documentation](https://docs.sizium.pigeonposse.com/guide/).
