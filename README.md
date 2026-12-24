# Sizium

[![Web](https://img.shields.io/badge/Web-grey?style=for-the-badge&logoColor=white)](https://pigeonposse.com)
[![About Us](https://img.shields.io/badge/About%20Us-grey?style=for-the-badge&logoColor=white)](https://pigeonposse.com?popup=about)
[![Donate](https://img.shields.io/badge/Donate-pink?style=for-the-badge&logoColor=white)](https://pigeonposse.com/?popup=donate)
[![Twitter](https://img.shields.io/badge/Twitter-black?style=for-the-badge&logoColor=white&logo=twitter)](https://twitter.com/pigeonposse_)
[![Instagram](https://img.shields.io/badge/Instagram-black?style=for-the-badge&logoColor=white&logo=instagram)](https://www.instagram.com/pigeon.posse/)
[![Medium](https://img.shields.io/badge/Medium-black?style=for-the-badge&logoColor=white&logo=medium)](https://medium.com/@pigeonposse)

[![BANNER](https://github.com/pigeonposse/sizium/blob/main/docs/public/banner.png?raw=true)](https://docs.sizium.pigeonposse.com/guide/lib)

[![License](https://img.shields.io/github/license/pigeonposse/sizium?style=for-the-badge&color=green&logoColor=white)](/LICENSE)
[![Version](https://img.shields.io/npm/v/sizium?style=for-the-badge&color=blue&label=Version)](https://www.npmjs.com/package/sizium)
[![NPM package minimized gzipped size](https://img.shields.io/bundlejs/size/@sizium/core?style=for-the-badge&color=orange&label=Minimized+size&logoColor=white)](https://www.npmjs.com/package/@sizium/core)
[![NPM Unpacked Size](https://img.shields.io/npm/unpacked-size/@sizium/core/2.1.1?style=for-the-badge&color=orange&logoColor=white)](https://www.npmjs.com/package/@sizium/core)

Get the actual size of any local or remote package

## Table of contents

- [What is `sizium`?](#what-is-sizium)
- [🔑 Installation](#-installation)
- [➕ More](#-more)
- [👨‍💻 Development](#-development)
- [❤️ Donate](#-donate)
- [📜 License](#-license)
- [✨ About us](#-about-us)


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



## 🔑 Installation

```bash 
npm install @sizium/core
# or
pnpm install @sizium/core
# or
yarn add @sizium/core
# or
bun add @sizium/core
# or
deno add @sizium/core
```

## ➕ More

- 🌞 [Core](https://docs.sizium.pigeonposse.com/guide/core)
- 📖 [Api](https://docs.sizium.pigeonposse.com/guide/api)
- [Api-client](https://docs.sizium.pigeonposse.com/guide/api-client)
- 🔢 [Cli](https://docs.sizium.pigeonposse.com/guide/cli)
- [Mcp](https://docs.sizium.pigeonposse.com/guide/mcp)
- [Lib](https://docs.sizium.pigeonposse.com/guide/lib)
- [Node-server](https://docs.sizium.pigeonposse.com/guide/node-server)


---

## 👨‍💻 Development

__Sizium__ is an open-source project and its development is open to anyone who wants to participate.

[![Issues](https://img.shields.io/badge/Issues-grey?style=for-the-badge)](https://github.com/pigeonposse/sizium/issues)
[![Pull requests](https://img.shields.io/badge/Pulls-grey?style=for-the-badge)](https://github.com/pigeonposse/sizium/pulls)
[![Read more](https://img.shields.io/badge/Read%20more-grey?style=for-the-badge)](https://sizium.pigeonposse.com)

## ❤️ Donate

Help us to develop more interesting things.

[![Donate](https://img.shields.io/badge/Donate-grey?style=for-the-badge)](https://pigeonposse.com/?popup=donate)

## 📜 License

This software is licensed with __[MIT](https://github.com/pigeonposse/sizium/blob/main/LICENSE)__.

[![Read more](https://img.shields.io/badge/Read-more-grey?style=for-the-badge)](https://github.com/pigeonposse/sizium/blob/main/LICENSE)

## ✨ About us

*PigeonPosse* is a __code development collective__ focused on creating practical and interesting tools that help developers and users enjoy a more agile and comfortable experience. Our projects cover various programming sectors and we do not have a thematic limitation in terms of projects.

[![More](https://img.shields.io/badge/Read-more-grey?style=for-the-badge)](https://github.com/pigeonposse)


## Contributors

|   | Name | Role |
| ----- | ---- | ---- |
| ![Angelo](https://github.com/angelespejo.png?size=72) | [Angelo](https://github.com/angelespejo) | 👑 Author |
| ![PigeonPosse](https://github.com/pigeonposse.png?size=72) | [PigeonPosse](https://github.com/pigeonposse) | 🏢 Organization |

---

[![Web](https://img.shields.io/badge/Web-grey?style=for-the-badge&logoColor=white)](https://pigeonposse.com)
[![About Us](https://img.shields.io/badge/About%20Us-grey?style=for-the-badge&logoColor=white)](https://pigeonposse.com?popup=about)
[![Donate](https://img.shields.io/badge/Donate-pink?style=for-the-badge&logoColor=white)](https://pigeonposse.com/?popup=donate)
[![Twitter](https://img.shields.io/badge/Twitter-black?style=for-the-badge&logoColor=white&logo=twitter)](https://twitter.com/pigeonposse_)
[![Instagram](https://img.shields.io/badge/Instagram-black?style=for-the-badge&logoColor=white&logo=instagram)](https://www.instagram.com/pigeon.posse/)
[![Medium](https://img.shields.io/badge/Medium-black?style=for-the-badge&logoColor=white&logo=medium)](https://medium.com/@pigeonposse)

<!--

██████╗ ██╗ ██████╗ ███████╗ ██████╗ ███╗   ██╗██████╗  ██████╗ ███████╗███████╗███████╗
██╔══██╗██║██╔════╝ ██╔════╝██╔═══██╗████╗  ██║██╔══██╗██╔═══██╗██╔════╝██╔════╝██╔════╝
██████╔╝██║██║  ███╗█████╗  ██║   ██║██╔██╗ ██║██████╔╝██║   ██║███████╗███████╗█████╗  
██╔═══╝ ██║██║   ██║██╔══╝  ██║   ██║██║╚██╗██║██╔═══╝ ██║   ██║╚════██║╚════██║██╔══╝  
██║     ██║╚██████╔╝███████╗╚██████╔╝██║ ╚████║██║     ╚██████╔╝███████║███████║███████╗
╚═╝     ╚═╝ ╚═════╝ ╚══════╝ ╚═════╝ ╚═╝  ╚═══╝╚═╝      ╚═════╝ ╚══════╝╚══════╝╚══════╝
█████╗█████╗█████╗█████╗█████╗█████╗█████╗█████╗█████╗                                  
╚════╝╚════╝╚════╝╚════╝╚════╝╚════╝╚════╝╚════╝╚════╝                                  
███████╗██╗███████╗██╗██╗   ██╗███╗   ███╗                                              
██╔════╝██║╚══███╔╝██║██║   ██║████╗ ████║                                              
███████╗██║  ███╔╝ ██║██║   ██║██╔████╔██║                                              
╚════██║██║ ███╔╝  ██║██║   ██║██║╚██╔╝██║                                              
███████║██║███████╗██║╚██████╔╝██║ ╚═╝ ██║                                              
╚══════╝╚═╝╚══════╝╚═╝ ╚═════╝ ╚═╝     ╚═╝                                              

- Author: [Angelo](https://github.com/angelespejo)
 - Contributors: [Angelo](https://github.com/angelespejo), [PigeonPosse](https://github.com/pigeonposse)


-->

