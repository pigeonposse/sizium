# FAQ & troubleshooting

## General

### What exactly does Sizium measure?

Sizium sums the `unpackedSize` reported in npm package metadata for the main package and every dependency in its tree. It returns total bytes, KB, and MB, plus per-package values.

### Does Sizium install or execute packages?

No. Remote packages are inspected through npm registry metadata only. Local inputs are read from disk (or a URL you provide). Sizium never runs package install scripts.

### Does Sizium include dev dependencies?

The dependency tree follows the runtime `dependencies` field of each package. `devDependencies` are read and displayed in package metadata when available, but they are not installed as part of the tree.

### Why does the total differ from `node_modules` on disk?

`unpackedSize` is the size npm reports for the published files of each package. Your local `node_modules` may include extra files (lockfiles, native binaries built locally, editor files) or fewer files due to deduplication, so numbers can differ slightly.

### Is the size a compressed download size or an unpacked size?

It is an **unpacked** size — how much space the files take after extraction. It is not the `.tgz` download size.

## Inputs

### What input formats are accepted?

- npm package names: `chalk`, `@sveltejs/kit`
- name + version/range: `react@18`, `react@^18.2.0`, `vite@8.4.5`
- local directory or `package.json` path: `./`, `./package.json`
- URL to a `package.json`: `https://example.com/package.json`
- JSON string: `{"name":"my-pkg","version":"1.0.0"}`

### Can I inspect a private package?

Sizium uses the public npm registry endpoint (`registry.npmjs.org`). Private packages from a private registry are not supported by the hosted web app or the default API. In the web app, drag and drop the project's `package.json` or its folder to inspect it locally — files are read in your browser and never uploaded. You can also inspect local files with the library or CLI.

### Can I compare packages?

Yes. In the web app, separate package names, URLs, or local project names with commas — for example `chalk, react, vite`. The comparison is saved in the URL too.

### The remote API rejects my input. Why?

The `@sizium/api` REST API accepts only npm package names (optionally with a version/range) to prevent arbitrary file or URL access on a server. Use the library locally if you need local paths or URLs.

## Web app

### A search seems stuck. What should I try?

Check your network connection to `registry.npmjs.org`. Very large packages with hundreds of dependencies can take a few seconds to resolve. Results are cached after the first successful search.

### Why is the dependency list paginated?

Packages like `webpack` can have hundreds of dependencies. Rendering all rows at once is slow on low-end devices, so the web app renders 40 at a time and lets you load more with **Show more**. Changing the filter or sort order resets the list.

### How do I share a result?

Copy the URL from your browser. It contains the package (`s`), optional filter (`filter`), and sort order (`sort`), and loads the same view for anyone who opens it.

## CLI & API

### How do I get machine-readable output?

Use `sizium -i <package> --res json` in the CLI, or call the REST API and read the JSON response. See the [CLI guide](/guide/cli/) and [REST API guide](/guide/api/).

### How do I run my own API server?

Install `@sizium/node-server` and run `sizium-server`, or embed `@sizium/api` in an existing Node.js server. See the [node server guide](/guide/node-server/).

### Error: package not found

Double-check the package name and version. You can test the name on [npmjs.com](https://www.npmjs.com/) first; version ranges that do not match any published version also return an error.

## Contributing

Found a bug or want to add a feature? Open an issue or pull request on [GitHub](https://github.com/pigeonposse/sizium).
