# 08: Toolbar popup

**What to build:** A 380 × 500 toolbar popup for translating typed or pasted text. It has a textarea, a 5,000-character counter, source and target controls, swap, translate, result actions, loading/error/empty states, and an options gear. It translates on a 400 ms typing debounce and on Ctrl/Cmd+Enter. On open it prefills the current selection best-effort by trying the top frame first and then all frames, and auto-translates that prefill once. It starts empty on restricted pages or when no content script is available. It uses the same provider messages and error mapping as the bubble, and its target override does not change the saved primary language.

**Blocked by:** 02 — Translation in the bubble; 03 — Primary language, language catalog, and options shell; 04 — Rich bubble result

**Status:** done

- [x] The popup opens at about 380 × 500 px with a textarea, character counter, source/target controls, swap, translate, result actions, and an options gear.
- [x] The popup enforces the 5,000-character cap and shows the counter.
- [x] Typed text translates after a 400 ms debounce and on Ctrl/Cmd+Enter.
- [x] A prefilled selection is best-effort from the top frame and then frames, translated automatically once, and not translated twice.
- [x] The popup starts empty on restricted pages and when no content script is available.
- [x] Loading, error, retry, empty, and result states match the bubble's behavior and error messages.
- [x] Swap and target override work without changing the saved primary language.
- [x] Copy, listen, and "Open in Google Translate" actions work for the popup result.
- [x] The options gear opens the options page.

## Comments

**2026-12-05 — Implemented and verified.**

- Added the 380 × 500 popup (`entrypoints/popup/`) with a typed/pasted textarea, live 5,000-character counter, source/target selects, swap, translate, result actions, loading/error/retry/empty states, and an options gear.
- Prefill asks the active tab's top frame first, then probes all frames through `tabs.executeScript` on Firefox MV2 or `scripting.executeScript` on Chrome MV3, and uses the first non-empty selection. Restricted pages, missing content scripts, and injection failures leave the popup empty. The prefill is auto-translated once only.
- Typed text translates after a 400 ms debounce and on Ctrl/Cmd+Enter. Text over 5,000 characters stays in the textarea, shows the shared "Selection is too long (max 5,000 characters)." notice, and is not sent. Prefilled over-limit selections behave the same way.
- Translation reuses the shared client, protocol, error mapping, language catalog, copy, speech, and Google Translate URL modules. The popup target override is per-popup only; swap and target changes never write to the settings repository. The textarea and language controls stay disabled until settings load, so the saved primary language cannot race the first translation.
- Added `activeTab` plus Chrome-only `scripting`, and `clipboardWrite` for the popup copy action. WXT emits `action.default_popup` on Chrome MV3 and `browser_action.default_popup` on Firefox MV2.

Verification: `pnpm check` passes (180 tests, 17 files), and `pnpm build` passes for Chrome MV3 and Firefox MV2. A Chromium/CDP harness against the unpacked Chrome build passed 59/59 checks covering popup dimensions, top-frame prefill, iframe-only fallback, top-frame priority, single auto-translation, restricted and no-content-script empty states, over-limit typed and prefilled text, detected language, target override without persistence, swap, debounce, Ctrl/Cmd+Enter, empty state, copy, listen with a stub voice, network error/retry recovery, the Google Translate link, and the options gear. Firefox runtime behavior is not exercised because Firefox is not installed in the environment; the MV2 build and generated manifest were verified.

Code review used parallel standards and spec reviews. No hard standards violations were found. Review fixes in `47409f1` added `clipboardWrite`, changed over-limit typing from silent truncation to the shared notice with no request, gated the initial translation on settings load, removed unrequested dictionary/romanization result UI, and consolidated duplicated record guards.

Commits: `1d71fa6` (implementation), `47409f1` (review fixes).
