# Sizium Web

Modern web app for [Sizium](https://sizium.pigeonposse.com). Search any npm package and inspect its true unpacked size, dependency tree, module type, links, and install scripts.

## Features

- Search npm packages by name, version, range, npm URL, or comma-separated list to compare.
- Drag & drop local `package.json` files (`local:name`) or project folders (`local-dir:name`), or choose them with the file/folder pickers. Adding another local package appends it to the current search; duplicate name/version uploads show an overwrite/keep-existing dialog.
- Selectable comparison cards (click or keyboard) with a persistent highlighted border/ring and selection animation with aggregate totals (combined weight, packages, dependencies, unpacked size), an auto-fit grid that reflows with the panel width (max 4 columns), dependency tabs to pivot between each compared package's tree, per-package remove buttons, plus JSON downloads (full search, comparison, and per-dependency).
- Animated result entrance transitions (reduced-motion aware) and metallic sheen effects on title, logo, and key buttons.
- Clickable dependency and "Installed by" entries that scroll to and highlight the package.
- Summary cards with total tree size, package size, package count, and module type.
- Dependency table with sorting, filtering, size bars, badges, and pagination.
- Shareable URLs for every single or comparison search, plus local tokens, filter, and sort state; searches are kept in browser history.
- Collapsible notification-style terminal callout with chevron toggle and horizontally scrollable icon tabs for npm, pnpm, yarn, bun, Deno, and Homebrew, updated with the searched package. Open before searching, collapsed by default when a search is active.
- Header actions for a highlighted Donate link, a Documentation popup (Project + search tips, CLI / Bin, Library with labeled/highlighted bash and TypeScript code blocks, Community with project links plus author/contributors from the monorepo package.json), and a Settings popup for theme (system/light/dark) and language (English/Español).
- Mobile bottom-sheet results panel attached to the bottom edge, full width, rounded top corners, sticky bar styled like desktop toolbars with matching close button, dismissible, resizable by dragging between min/max heights, reopening on new searches; sticky result/compare summaries and dependency filters stay pinned while scrolling; comparison cards stack full-width in one column with compact metrics; floating tooltips and viewport-clamped popovers avoid clipping.
- Desktop results panel can be closed/reopened from a close button just outside its top-left edge and resized by dragging its left-edge handle within min/max limits; dependency sort/filter bars stay sticky below the compact summary as slim inline toolbars (max two rows); in comparison mode the sticky header collapses to a single slim row of selectable/removable package chips (duplicate package tabs hide while scrolled); the mobile sheet bar is hidden on desktop and left content is centered vertically and horizontally.
- Desktop split layout: logo/header, search/local controls, terminal callout, and popular packages on a clean compact left side; full-height results panel attached to the right edge with left-side radius, half-screen default width, independent scroll, no horizontal scroll, and sticky summaries that collapse into compact bars on scroll with an info popover for details/links. Comparison package tabs stay sticky.
- Popular package shortcuts placed below the terminal callout.
- Accessible keyboard-friendly dependency popovers, hover emphasis, and improved select controls.
- SEO metadata, Open Graph/Twitter cards, sitemap/robots, and JSON-LD structured data.
- Results cached in the browser for fast repeat searches.
- PWA support, responsive layout, reduced-motion support, and keyboard shortcuts (`/` or `Cmd/Ctrl + K`).
- Content Security Policy and security headers.

## Development

```bash
pnpm install
pnpm dev
```

## Check, test and build

```bash
pnpm check   # svelte-check
pnpm test    # Playwright e2e
pnpm build   # production build for Cloudflare Workers
```

## Deploy

The app uses `@sveltejs/adapter-cloudflare` and builds to `.cloudflare/output`. Deploy with the Cloudflare CLI:

```bash
cf deploy --prebuilt
```
- Documentation modal Community tab includes project links (GitHub, issues, organization, homepage, docs, contributing, donate, license) and author/contributors sourced from the monorepo package.json.
