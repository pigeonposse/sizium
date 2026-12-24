---
'@sizium/web': minor
---

Polish results panel behavior, accessibility, localization and web metadata:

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
