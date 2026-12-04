# 01: Loadable extension with selection icon and bubble shell

**What to build:** A walking-skeleton Qriw Translate extension that loads in Firefox/Zen and Chrome from one pnpm/WXT project. The project builds Firefox MV2 and Chrome MV3 outputs, uses strict TypeScript, Vitest, ESLint, and Prettier, and carries the original Qriw mark plus 16/32/48/128 px toolbar icons. On a normal page, a settled mouse or keyboard selection shows a 24 px Qriw icon near the selection end, offset about 6 px and kept inside the viewport. Clicking the icon opens a 360 px Shadow DOM bubble anchored beside it, showing the selected source text and a close control; the icon stays visible. Outside click, Escape, page scroll, window resize, selection collapse, and the close button dismiss the bubble, while scrolling inside the bubble does not. Inputs, textareas, PDFs, and restricted pages are ignored quietly; contenteditable and iframe selections work. No translation request is made in this slice.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] `pnpm` install, typecheck, test, lint, Firefox build, and Chrome build commands exist and pass; outputs are loadable temporarily.
- [x] The extension loads in Firefox/Zen and the content script runs on normal pages and in iframes.
- [x] Mouse drag, double-click, and triple-click selections show the icon after the selection settles; keyboard selections show it after the settle delay.
- [x] The icon is a 24 px circular Qriw button positioned near the selection end, offset about 6 px, and clamped to the viewport.
- [x] The Qriw UI lives in a Shadow DOM host that resets inherited page styles, uses a very high z-index, and disables pointer events outside the icon and bubble.
- [x] Clicking the icon opens a 360 px bubble anchored beside the icon with the source text and a close control; the selection is not cleared and the icon remains visible.
- [x] Bubble placement prefers below-left, flips above or left when needed, clamps to 8 px viewport margins, and caps at the viewport width minus margins and 70 vh with an internal scroll area.
- [x] Outside click, Escape, page scroll, window resize, selection collapse, and close dismiss the bubble; internal bubble scrolling does not.
- [x] Selections in inputs, textareas, PDFs, and restricted pages are ignored quietly; contenteditable and iframe selections work.
- [x] The geometry seam is a pure, tested placement function covering below/above flipping, horizontal clamping, and viewport edges.
- [x] The original Qriw mark and toolbar icons are present; no Google logo, colors, or trade dress is used.
- [x] No network request is made and no selected text is persisted or logged.

## Comments

- 2026-12-04: Implemented. `pnpm check` and both browser builds pass. Verified with a 41-check Chromium WebDriver smoke suite, targeted backward/RTL selection, keyboard, shift-click, and srcdoc-iframe checks, and `web-ext lint` (only the expected `data_collection_permissions` warning, deferred to ticket 10).
- 2026-12-04: Manually verified in Zen. Earlier no-icon reports were caused by loading the temporary add-on from `.output/firefox-mv2/manifest.json` in a Flatpak browser: the sandbox exposed only `manifest.json`, so `content-scripts/content.js` failed with `Unable to load script`. Loading the packaged XPI works; because it is a single file, the file picker can grant access to it directly from `.output`. README now documents the Flatpak packaging step.
- 2026-12-04: Added `pnpm package:firefox`, which builds and writes `.output/qriw-firefox.xpi` directly with no intermediate zip or manual copy. README and AGENTS command docs updated.
