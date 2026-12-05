# 06: Bubble language controls and never-show action

**What to build:** The bubble's language controls. The source language can be overridden for the current bubble, the target language can be overridden for the current bubble, and the target override resets when the bubble closes. The language pickers are searchable over the bundled catalog. Swap moves the current translation into the source block, sets the new source to the previous target, sets the new target to the previous source, and translates again. The footer's "Never show on this site" action adds the current hostname to the local exclusion list and closes the bubble.

**Blocked by:** 03 — Primary language, language catalog, and options shell; 04 — Rich bubble result; 05 — Selection modes, same-language heuristic, and exclusions

**Status:** done

- [x] The bubble lets the user override the detected source language for the current bubble and translates again.
- [x] The bubble lets the user override the target language for the current bubble and translates again without changing the saved primary language.
- [x] The target override resets when the bubble closes; the saved primary language remains the default.
- [x] Source and target pickers are searchable by English and native language names.
- [x] Swap moves the current translation into the source block, reverses source and target, and translates the new pair.
- [x] "Never show on this site" adds the current hostname to the local exclusion list and closes the bubble.
- [x] The bubble handles a provider result where source equals target with the specified "already in [language]" message.

## Comments

**2026-12-05 — Implemented and verified.**

- Added a persistent source/target language row to the bubble with searchable English/native pickers, per-bubble overrides, and swap.
- Language state lives in a pure `src/content/bubble-languages.ts` seam; `QriwUi` emits complete translation requests and reuses `TranslationRequest`.
- The target defaults from the saved primary language each time the bubble opens, so overrides reset on close.
- "Never show on this site" saves the current hostname through the settings repository, updates the content script's cached settings, and closes the UI immediately.
- Escape closes an open picker first, then dismisses the bubble and icon; picker open/close repositions the bubble so it stays clamped to the viewport.

Verification: `pnpm check` (156 tests, 13 files), `pnpm build` (Chrome MV3 + Firefox MV2), and a Chromium/chromedriver harness against the unpacked Chrome build with a mocked translation endpoint — 25/25 checks covering source/target overrides and retranslation, target reset on reopen, English/native search, swap text and language reversal, same-language message, exclusion persistence and automatic suppression, Escape ordering, and viewport clamping.

Commits: `1ebb867` (implementation), `de8f225` (review fixes).

**2026-12-05 — Release-verification fix.**

Release verification found that choosing a language in Firefox dismissed the bubble: removing the picker dropped focus to the document, Firefox collapsed the page selection, and the selection-change handler dismissed the bubble. `778904a` restored focus for the selection path, and `39860f6` completed it by making every picker close restore focus to the trigger after the language label updates — including swap and in-bubble actions while the picker is open.

Rechecked in Firefox 161 and Zen 1.25b with `pnpm check` (181 tests) and the packaged MV2 build: extras harness 15/15 in both, including choosing a language, swapping with a picker open, and clicking Copy with a picker open; the full matrix remained 27/27 in both.

