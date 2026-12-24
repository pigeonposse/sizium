# @sizium/web

## 2.1.1

### Patch Changes

- [`98c8ea7`](https://github.com/pigeonposse/sizium/commit/98c8ea75a5c6b9bb6acc1af63db4dc157647e1cd) Thanks [@angelespejo](https://github.com/angelespejo)! - Polish results panel behavior, accessibility, localization and web metadata:
  
  - Rework the right-panel sticky behavior: the full package/compare overview now scrolls normally and the compact summary only appears after the overview has scrolled past, without changing the panel scroll height or jumping content. Sticky dependency toolbars use measured CSS offsets and no longer overlap the overview.
  - Reuse the same compact sticky pattern in comparison mode, compact the comparison header/grid, and remove sticky pinning of the full comparison cards.
  - Add a visible reopen button for the desktop panel and mobile sheet, and keep the previous panel width.
  - Make the mobile results sheet a focus-trapped dialog with `aria-modal`, Escape close and focus restoration.
  - Refactor comparison cards to avoid nested interactive controls, add a keyboard-accessible select button with `aria-pressed`, and increase touch targets/font sizes across compact bars, icon actions, filters, badges and comparison cards.
  - Translate the remaining hardcoded strings (stats, error messages, panel labels) into English and Spanish, and persist comparison filter/sort state in the URL.
  - Apply saved theme and language attributes before first paint via `theme-init.js` to avoid theme flashes, and allow Cloudflare Insights origins in the CSP.
  - Compact mobile stats into two columns, keep the mobile dependency filters on a single row, and avoid icon action rows wrapping awkwardly.
  - Require at least two characters before live search runs, show floating tooltips on touch taps as well as hover/focus, and update the web documentation.
  - Remove the rotated background grid from the backdrop for a cleaner background.
  - Remove the distracting mobile sheet close button; the mobile sheet can be dismissed by tapping the backdrop or pressing Escape.
- Updated dependencies []:
  - @sizium/core@2.1.1

## 2.1.0

### Minor Changes

- Add the new `@sizium/mcp` package with stdio/HTTP MCP server tools for package inspection, comparison, install-script detection and registry search.
- Redesign the web app with local/remote search, comparisons, saved URL searches, dependency filters, JSON exports, responsive desktop/mobile sticky panels, PWA/SEO metadata, theme and language settings, and project documentation.
- Expand documentation, security hardening, dependency overrides, CI workflows and package configuration.

### Patch Changes

- Updated dependencies []:
  - @sizium/core@2.1.0

## 2.0.6

### Patch Changes

- update deps

- Updated dependencies []:
  - @sizium/core@2.0.6

## 2.0.5

### Patch Changes

- fix CHANGELOG files

- Updated dependencies []:
  - @sizium/core@2.0.5

## 2.0.4

### Minor Changes

- Update deps, fix web issues, refactor some code, fix issue with mayor dependence in @sizium/cli

- Updated dependencies []:
  - @sizium/core@2.0.4

## 0.2.3

### Patch Changes

- fix search issue in web

- Updated dependencies []:
  - @sizium/core@0.2.3

## 0.2.2

### Patch Changes

- fix issues with siziumFilter

- Updated dependencies []:
  - @sizium/core@0.2.2

## 0.2.1

### Patch Changes

- Avoid package redundancies in the core package, add functions on the web

- Updated dependencies []:
  - @sizium/core@0.2.1

## 0.2.0

### Minor Changes

- Update license to MIT

### Patch Changes

- Updated dependencies []:
  - @sizium/core@0.2.0

## 0.1.1

### Patch Changes

- add web feats

- Updated dependencies []:
  - @sizium/core@0.1.1

## 0.1.0

### Minor Changes

- add feats to core and web

### Patch Changes

- Updated dependencies []:
  - @sizium/core@0.1.0

## 0.0.11

### Patch Changes

- update cli output

- Updated dependencies []:
  - @sizium/core@0.0.11

## 0.0.10

### Patch Changes

- upd docs

- Updated dependencies []:
  - @sizium/core@0.0.10

## 0.0.9

### Patch Changes

- add pkg info

- Updated dependencies []:
  - @sizium/core@0.0.9

## 0.0.8

### Patch Changes

- up version, fixing binaries

- Updated dependencies []:
  - @sizium/core@0.0.8

## 0.0.7

### Patch Changes

- improve performance

- Updated dependencies []:
  - @sizium/core@0.0.7

## 0.0.6

### Patch Changes

- up web

- Updated dependencies []:
  - @sizium/core@0.0.6

## 0.0.5

### Patch Changes

- Up documentation

- Updated dependencies []:
  - @sizium/core@0.0.5

## 0.0.4

### Patch Changes

- Update web, fix core bugs, add core errors

- Updated dependencies []:
  - @sizium/core@0.0.4

## 0.0.2

### Patch Changes

- Add web

- Updated dependencies []:
  - @sizium/core@0.0.3
