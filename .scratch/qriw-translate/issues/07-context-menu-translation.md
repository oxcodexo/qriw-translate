# 07: Context menu translation

**What to build:** A right-click "Translate selection with Qriw" menu item for selection contexts only, created on install and startup. Choosing it sends the selected text and frame ID to the content script in that frame, which opens the bubble and translates. It works in the top frame and in iframes, and it still works on excluded sites because it is a manual surface. On restricted pages it fails with a generic warning rather than a broken bubble.

**Blocked by:** 02 — Translation in the bubble; 03 — Primary language, language catalog, and options shell; 05 — Selection modes, same-language heuristic, and exclusions

**Status:** done

- [x] The context menu item appears only for selection contexts and uses the static label "Translate selection with Qriw".
- [x] The item is created on install and on startup and is not duplicated.
- [x] Choosing it translates the selected text in the bubble in the top frame.
- [x] Choosing it in an iframe translates that frame's selection in a bubble in that frame.
- [x] The action still works on an excluded site, because manual translation is not suppressed.
- [x] Restricted pages produce a generic warning and do not leave a broken bubble.
- [x] The menu item is not present for non-selection contexts and there is no page-translation item.

## Comments

**2026-12-05 — Implemented and verified.**

- Added a selection-only context menu (`contexts: ['selection']`, static title "Translate selection with Qriw", fixed id `qriw-translate-selection`) created on both install and startup; creation removes the id first so repeated startup registration cannot duplicate it.
- Click routing lives in `src/context-menu/background.ts`: the background sends `{ type: 'qriw:translate-selection', text }` to the clicked tab with `{ frameId }`, so the frame that owns the selection receives it.
- The content script acknowledges synchronously, opens the bubble in that frame, and treats the menu text as authoritative while using the live selection only for placement. This path bypasses exclusions and the automatic selection mode.
- When delivery fails because no content script is listening (restricted pages), the background shows a generic 4-second `!` badge and warning title, then restores the action's default title. No bubble is created.
- Over-limit manual selections show the existing 5,000-character notice instead of sending.

Verification: `pnpm check` (167 tests, 15 files), `pnpm build` (Chrome MV3 + Firefox MV2), and a Chromium/CDP harness against the unpacked Chrome build — 6/6 checks covering menu presence, top-frame translation, menu text taking precedence over a changed live selection, iframe-targeted bubble placement, excluded-site manual translation, and the over-limit notice. Restricted-page delivery falls into the badge warning path exercised by unit tests; native right-click interaction itself is not automatable headlessly.

Commits: `f325e12` (implementation), `9fd8444` and `c319a7e` (review fixes).
