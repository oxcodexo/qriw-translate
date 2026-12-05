# 09: Welcome, reset, and about

**What to build:** The first-run and recovery parts of the options page. A welcome banner explains the selection flow and privacy model, appears once, and can be dismissed. Reset-to-defaults asks for confirmation and restores the primary language from the browser UI language when supported (otherwise English), the icon selection mode, the same-language toggle off, and clears excluded sites while preserving the welcome flag. An about section explains the project and carries the "not affiliated with Google" note. The options page continues to follow system dark mode.

**Blocked by:** 03 — Primary language, language catalog, and options shell; 05 — Selection modes, same-language heuristic, and exclusions

**Status:** done

- [x] The welcome banner appears on the first options visit, explains the selection flow and privacy model, and stays dismissed after dismissal.
- [x] The welcome banner does not reappear on later visits or after reset.
- [x] Reset asks for confirmation before changing anything.
- [x] Reset restores the primary language from the browser UI language when supported, otherwise English; restores the icon mode; turns the same-language toggle off; and clears excluded sites.
- [x] Reset preserves the welcome flag.
- [x] The about section includes the project description and the "not affiliated with Google" note.
- [x] The options page follows system dark mode throughout.

## Comments

### 2026-12-05 — Implementation and review

Delivered in `dbba3a3` (`Add welcome, reset, and about to options`) with review fixes in `c8a3e31` and `965b95e`.

- `pnpm check` passes: strict TypeScript, 181 tests across 17 files, ESLint, and Prettier.
- `pnpm build` passes for Chrome MV3 and Firefox MV2.
- The options page now renders a first-run welcome banner with the selection flow and privacy model, persists dismissal through the local welcome flag, and hides it on later visits and after reset. The about panel carries the project description and the "not affiliated with Google" note.
- Reset shows an inline confirmation with Cancel and Escape handling before any write. Confirming resets the primary language from `browser.i18n.getUILanguage()` through the settings repository (supported regional locales normalize to catalog codes; unsupported locales fall back to English), restores icon mode, turns the same-language toggle off, clears excluded sites, and preserves the welcome flag.
- A 16-check headless Chromium harness against the unpacked Chrome build passed: first-run banner content; dismissal surviving reload; confirmation shown before writes; settings unchanged during confirmation, cancel, and Escape outside the focused group; reset restoring a supported `fr-CA` UI language to French; icon mode, same-language off, and cleared exclusions after reset; persistence across reload; welcome flag preserved; and dark mode applying the specified surface, text, border, and accent tokens to the page and banner.
- The privacy page link remains ticket 10's deliverable; this ticket provides the about content it will sit alongside.
