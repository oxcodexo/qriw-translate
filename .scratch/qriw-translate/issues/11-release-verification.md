# 11: Release verification

**What to build:** The release gate. Run typecheck, unit tests, the Firefox build, the Chrome build, and `web-ext lint` on the Firefox output. Run the manual matrix in Firefox 161 and Zen 1.24.3b covering all three selection modes; the same-language toggle on and off; page language present, missing, and unrecognized; mixed-script selections; normal text, links, contenteditable, iframes, and keyboard selection; single words, phrases, long text, RTL source and target, and non-Latin scripts; bubble loading, success, error, retry, copy, TTS, swap, source override, target override, and close behavior; context menu in the top frame and iframe; popup empty, typed, prefilled, iframe, and restricted; options language search, mode, toggle, excluded sites, reset, and first-run banner; dark mode, reduced motion, 200% zoom, and narrow windows; excluded-site behavior; restricted pages; offline, 429, and timeout simulation; and no selected text in console logs with no persistent history. Run the Chrome MV3 unpacked smoke test. Fix defects found.

**Blocked by:** 01 — Loadable extension with selection icon and bubble shell; 02 — Translation in the bubble; 03 — Primary language, language catalog, and options shell; 04 — Rich bubble result; 05 — Selection modes, same-language heuristic, and exclusions; 06 — Bubble language controls and never-show action; 07 — Context menu translation; 08 — Toolbar popup; 09 — Welcome, reset, and about; 10 — Privacy page and release docs

**Status:** ready-for-human

- [ ] Typecheck, unit tests, Firefox build, Chrome build, and `web-ext lint` pass; lint is clean or has only documented warnings.
- [ ] The Firefox MV2 build loads in Firefox 161 and Zen 1.24.3b.
- [ ] The Chrome MV3 build loads unpacked and the core selection-to-translation, popup, and options flow works.
- [ ] Every item in the manual matrix passes in both Firefox 161 and Zen 1.24.3b.
- [ ] Dark mode, RTL text, keyboard selection, iframe selection, the 5,000-character limit, offline errors, and 429 errors are handled gracefully.
- [ ] No selected text appears in console logs and no translation history is stored.
- [ ] Excluded sites suppress automatic behavior but not manual translation.
- [ ] README, PRIVACY.md, MIT license, and the in-extension privacy page are present and accurate.
- [ ] Any defects found during verification are fixed and rechecked.
