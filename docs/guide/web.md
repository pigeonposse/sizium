# Web app guide

The Sizium web app at **[sizium.pigeonposse.com](https://sizium.pigeonposse.com)** lets you inspect any npm package visually — no install required.

## Basic usage

1. Open the web app.
2. Type a package name, an npm URL, or a comma-separated list of packages in the search box. Examples:
   - `chalk`
   - `react@18`
   - `https://www.npmjs.com/package/@sizium/cli`
   - `chalk, react, vite` (compare multiple packages)
3. Press **Enter** (or click **Inspect**) to load the result.

The results also update automatically after a short pause when you edit the search box. If you clear the search box (or press the clear button), the current result is cleared too. Result panels animate in with a subtle entrance transition (disabled with reduced motion).

Hints for comparing with commas and focusing the search (`/` or `Cmd/Ctrl + K`) appear right below the search box and drop zone. Below the terminal command callout, **Popular packages** shows quick shortcuts mixing well-known npm packages with packages from the PigeonPosse ecosystem.

## Local packages and project folders

You can inspect packages without publishing them to npm:

- **Drag and drop** a `package.json` file onto the drop zone.
- **Drag and drop** a project folder that contains a `package.json` at its root (nested project folders are searched up to two levels deep, ignoring `node_modules`, `.git`, and build folders).
- Or use the **Choose package.json** and **Choose folder** buttons.

Local files are read entirely in your browser and are kept distinct in the search box and URL:

- A local `package.json` file uses the `local:` prefix with the package name — for example `local:my-package`.
- A local project folder uses the `local-dir:` prefix with the folder name — for example `local-dir:my-project`.

Append more packages with a comma (for example `local:my-package, react, vite` or `local-dir:my-project, chalk`) to compare a local package against npm packages. You can also upload another local file or folder while a package is already loaded: the new local package is added to the current search so you can compare local packages with each other or with registry packages.

If a local package with the same package name and version is already loaded, a dialog appears showing the loaded and incoming files so you can choose **Keep existing** or **Overwrite**.

When picking a folder in supported browsers, Sizium uses the native directory picker and skips heavy folders such as `node_modules`, `.git`, build outputs, and hidden folders instead of scanning them. Drag and drop uses the same skip list.

## Comparing packages

Separate two or more packages with commas to compare them side by side:

```text
chalk, react, vite, @sveltejs/kit
```

The comparison view also shows aggregate totals for all compared packages: combined weight, total packages in the trees, total direct dependencies, and combined unpacked size. The comparison grid adapts to the available panel width using auto-fit cards (at most 4 columns), so resizing the panel reflows and aligns the cards.

The comparison view shows, for each package:

- Total dependency-tree size and a size bar relative to the largest package.
- Unpacked package size, installed package count, direct dependency count.
- Module type (ESM / CommonJS), license, and TypeScript types support.
- Install lifecycle script warning when present.
- External links, an **Inspect** button to open that package's full dependency tree, and a **remove** button to drop the package from the comparison easily (when only one remains it becomes a normal single result).

You can click any comparison card (or focus it and press Enter/Space) to select that package and show its dependency tree; the active card keeps a highlighted border and ring with a short selection animation even while hovered. Below the comparison summary, a row of package tabs also lets you pivot between each compared package's dependency tree. The selected package's dependencies have their own sorting, filtering, pagination, link popovers, and JSON download buttons.

## URLs

The search box accepts:

- npm package pages: `https://www.npmjs.com/package/@sizium/cli` (also with `/v/1.2.3`).
- Direct URLs to a `package.json` file (for example a raw GitHub URL or any CORS-enabled URL).

## Download JSON

Use the download icon on a package overview, comparison view, or dependency card to export Sizium data as a formatted JSON file:

- Single package: the complete `SiziumResponse` (all packages, sizes, dependencies, and metadata).
- Comparison: an object with the query, timestamp, and every result (including any errors).
- Dependency card: the package metadata plus its tree context and query.

## Reading the results

The package result page has three parts:

- **Package overview** — name, version, description, author, license, source badge (local/URL), external links (npm, UNPKG, repository, homepage, sponsor, security report), and a subtle icon button to download JSON.
- **Summary cards** — total tree size, the package's own unpacked size, number of packages installed, and module type.
- **Dependencies** — every package in the tree with its share of the total size, version, badges, metadata, and external links (including npm, UNPKG, repository, homepage, sponsor, and security report) in the card footer. Hovering highlights a dependency card. Use the sort control to sort by size, dependency level, A–Z, and more, and the filter box to narrow the list.

On mobile/tablet, search results open as a full-width bottom sheet attached to the bottom edge, with rounded top corners, a slim sticky bar styled like the desktop toolbars (glass surface, border, shadow, blur), a drag handle, a backdrop, and a close button matching the desktop close button. Drag the bar up or down to resize the sheet between 35% and 92% of the screen height; making a new search reopens it. Sticky result summaries, comparison summaries, dependency filters, and comparison filters also stay pinned below the sheet bar while scrolling, collapsing to compact chips and hiding duplicate tabs on scroll. Comparison cards stack in a single column at full width with compact four-column metrics on mobile. Tooltips render in a floating viewport layer and popovers clamp/flip inside the visible results area so they are not clipped by the window or surrounding panels.

On desktop, once a search has results the page splits into two independently scrollable sides: the logo/header, search and local-file controls, terminal callout, and popular packages stay on the left without any extra container border or background, while the right side is a full-height results panel attached to the right edge of the window with rounded corners only on its left side and a default width of half the screen (resizable from the handle). The right panel can be closed from a floating close button just outside its top-left edge (the mobile sheet bar is mobile-only) and reopened by running a search again. A resize handle on its left edge lets you make the panel wider or narrower within min/max limits (keyboard arrows, Home, and End also work). The left column centers its content vertically and horizontally and keeps it compact, and the background grid is rotated into a subtle diamond pattern. The package summary (or comparison summary) stays sticky at the top of the right panel while dependencies scroll underneath; once the panel is scrolled, it collapses into a much narrower compact summary with a larger package title and a details/links info popover. In comparison mode, scrolling collapses the header into a single slim row of selectable/removable package chips and hides the duplicate package tabs, while the dependency sort/filter bars stay sticky just below the compact summary as thin single-line toolbars (wrapping to at most two rows in narrow panels) with compact selects and search fields. Chips stay on one line with horizontal scrolling when there are many packages. Scrollbars are custom-styled, hidden on the left side, and the right panel never scrolls horizontally.

Each dependency also has a subtle icon button to download that package's JSON export. Dependency cards and the “Installed by” / “Dependencies” popovers are keyboard accessible: focus the trigger to open the popover, move through its links with `Tab`, and press `Esc` to close it.

Clicking an entry inside **Dependencies** or **Installed by** scrolls to that package's card in the list, reveals it if it was filtered out or beyond the first page, and highlights it.

Packages with install lifecycle scripts are highlighted with a warning so you know before installing them.

## Terminal commands

A collapsible notification-style callout below the results shows copy-ready examples in horizontally scrollable tabs for **npm**, **pnpm**, **yarn**, **bun**, **Deno**, and **Homebrew**. Use the chevron button to expand or collapse it. It starts expanded before any search and collapses automatically when a search is active, while still allowing manual expansion. When a package is loaded, the example updates to use the searched package — for example searching `vite` shows `npx sizium -i vite` and `npx sizium vite,sizium`. The Homebrew tab also includes the `brew install pigeonposse/sizium/sizium` install command. Use `←` / `→` to move between tabs.

| Manager | Inspect | Compare |
| ------- | ------- | ------- |
| npm | `npx sizium -i vite` | `npx sizium vite,sizium` |
| pnpm | `pnpm dlx sizium -i vite` | `pnpm dlx sizium vite,sizium` |
| yarn | `yarn dlx sizium -i vite` | `yarn dlx sizium vite,sizium` |
| bun | `bunx sizium -i vite` | `bunx sizium vite,sizium` |
| Deno | `deno run -A npm:sizium -i vite` | `deno run -A npm:sizium vite,sizium` |
| Homebrew | `sizium -i vite` (after `brew install pigeonposse/sizium/sizium`) | `sizium vite,sizium` |

## Header actions, docs, and settings

- **Donate** — highlighted support button in the header.
- **Documentation** — opens a popup with four tabs: Project overview (including search, comparison, and local-file guidance), CLI / Bin, Library, and Community. The Community tab lists project metadata from the monorepo `package.json`: GitHub repository, issues, organization, homepage, documentation, contributing guide, donate, license, author, and contributors. Each code block is labeled with its language (bash, TypeScript), with the install command and TypeScript usage separated into independent syntax-highlighted blocks.
- **Settings** — opens a popup to switch the theme between **System**, **Light**, and **Dark**, and the interface language between **English** and **Español**. Preferences are saved in your browser.

## Keyboard shortcuts

| Shortcut | Action |
| -------- | ------ |
| `/` or `Cmd/Ctrl + K` | Focus the search box |
| `Enter` | Search / compare |
| `Esc` | Clear a focused search box (native input behavior) |

## Shareable URLs

The web app keeps your current view in the URL, so you can bookmark or share a result:

```text
https://sizium.pigeonposse.com/?s=react%4018
https://sizium.pigeonposse.com/?s=chalk%2C%20react%2C%20vite
https://sizium.pigeonposse.com/?s=vite&filter=rolldown&sort=size
```

| Parameter | Meaning | Example |
| --------- | ------- | ------- |
| `s` | Package name, URL, local token, or comma-separated packages | `s=chalk`, `s=@sveltejs/kit`, `s=react@18`, `s=chalk, react`, `s=local:my-package, chalk`, `s=local-dir:my-project, chalk` |
| `filter` | Text filter for dependency names | `filter=rollup` |
| `sort` | Sort order: `level` (default), `size`, `atoz`, `ztoa`, `dep-size`, `dep-count` | `sort=size` |

Every search — single package or comma-separated comparison — is saved in the URL and added to browser history, so back/forward restores previous searches. Navigating with links or the "Inspect package in Sizium" action on a dependency refreshes the results automatically.

## Performance and caching

- Results are cached in your browser for up to 3 hours (session storage), so searching for the same package again is instant.
- SEO metadata includes canonical URL, Open Graph, Twitter cards, sitemap/robots, and structured JSON-LD data for the site, application, organization, and source code.
- Large dependency lists render in batches with a **Show more** button to keep the page responsive.
- The search input, filter, and sort also work with reduced-motion settings and keyboard navigation.

## Privacy

The web app talks directly to the public npm registry (`registry.npmjs.org`) to load package metadata. Local files you drop are read in your browser and are not uploaded. It does not send your queries to a Sizium server, and it does not require an account.

## PWA support

The web app includes a web app manifest and service worker, so you can install it from supported browsers and keep the shell available offline.
