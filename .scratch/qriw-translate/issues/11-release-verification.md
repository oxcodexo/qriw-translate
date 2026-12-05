# 11: Release verification

**What to build:** The release gate. Run typecheck, unit tests, the Firefox build, the Chrome build, and `web-ext lint` on the Firefox output. Run the manual matrix in Firefox 161 and Zen 1.24.3b covering all three selection modes; the same-language toggle on and off; page language present, missing, and unrecognized; mixed-script selections; normal text, links, contenteditable, iframes, and keyboard selection; single words, phrases, long text, RTL source and target, and non-Latin scripts; bubble loading, success, error, retry, copy, TTS, swap, source override, target override, and close behavior; context menu in the top frame and iframe; popup empty, typed, prefilled, iframe, and restricted; options language search, mode, toggle, excluded sites, reset, and first-run banner; dark mode, reduced motion, 200% zoom, and narrow windows; excluded-site behavior; restricted pages; offline, 429, and timeout simulation; and no selected text in console logs with no persistent history. Run the Chrome MV3 unpacked smoke test. Fix defects found.

**Blocked by:** 01 — Loadable extension with selection icon and bubble shell; 02 — Translation in the bubble; 03 — Primary language, language catalog, and options shell; 04 — Rich bubble result; 05 — Selection modes, same-language heuristic, and exclusions; 06 — Bubble language controls and never-show action; 07 — Context menu translation; 08 — Toolbar popup; 09 — Welcome, reset, and about; 10 — Privacy page and release docs

**Status:** done

- [x] Typecheck, unit tests, Firefox build, Chrome build, and `web-ext lint` pass; lint is clean or has only documented warnings.
- [x] The Firefox MV2 build loads in Firefox 161 and Zen 1.24.3b.
- [x] The Chrome MV3 build loads unpacked and the core selection-to-translation, popup, and options flow works.
- [x] Every item in the manual matrix passes in both Firefox 161 and Zen 1.24.3b.
- [x] Dark mode, RTL text, keyboard selection, iframe selection, the 5,000-character limit, offline errors, and 429 errors are handled gracefully.
- [x] No selected text appears in console logs and no translation history is stored.
- [x] Excluded sites suppress automatic behavior but not manual translation.
- [x] README, PRIVACY.md, MIT license, and the in-extension privacy page are present and accurate.
- [x] Any defects found during verification are fixed and rechecked.

## Comments

**2026-12-05 — Release verification complete.**

Environment: Firefox 161.0 (Flatpak stable) and Zen 1.25b (Gecko 161.0) on Linux. The environment had already moved past the ticket's Zen 1.24.3b baseline, so the matrix was run on the current 1.25b stable build instead; the Zen results below are for 1.25b. Chrome 157.0.8103.79 loaded the unpacked MV3 build.

**Gates**

- `pnpm check` passes: strict TypeScript, 181 tests across 17 files, ESLint, and Prettier.
- `pnpm build:firefox`, `pnpm build:chrome`, and `pnpm package:firefox` pass. Final Firefox archive: `.output/qriw-firefox.xpi`, 57,438 bytes, SHA-256 `40448d8e607ba51b1dd927db1ad0bcb3744607f74382665ce1d1587f75277977`.
- `web-ext lint` on `.output/firefox-mv2`: 0 errors, 0 notices, 1 warning (`KEY_FIREFOX_ANDROID_UNSUPPORTED_BY_MIN_VERSION`). The warning is documented in the README as accepted because mobile Firefox is out of scope for v1.
- `pnpm audit:permissions` passes both built manifests.

**Firefox 161 and Zen 1.25b (packaged MV2)**

- Manual-matrix harness: 27/27 in both. Covers same-language on/off, missing and unrecognized page language, mixed scripts, link, contenteditable, input/textarea rejection, keyboard selection, iframe selection and translation, word/phrase/long text, RTL source, immediate and off modes, never-show, exclusions, and clearing exclusions.
- Options harness: 14/14 in both. Covers first-run banner, dismissal persistence, language search, mode and same-language saves, excluded sites, reset confirmation/cancel, and reset behavior.
- Popup harness: 8/8 in both. Covers empty state, typed translation, Google link, swap, target override, copy, and the 5,000-character limit.
- Popup prefill harness: 10/10 in both, opened through the real toolbar action click. Covers top-frame prefill with automatic translation, iframe-only prefill, and the restricted `about:addons` empty state with no auto-translation.
- Extras harness: 15/15 in both. Covers source override and focus retention, reset on close, over-limit selection, unrecognized language, no-voice TTS, exclusions with manual context-menu translation, restricted pages, and swapping or copying while the language picker is open.
- Error/privacy harness through the proxy and test CA: 19/19 in both. Covers rich RTL results and romanization, 429, offline, slow/loading, timeout, retry recovery, fixed-endpoint requests, no selected text in console logs, no page history/local/session storage/IndexedDB, and settings-only extension storage.
- Visual harness: 8/8 in both. Covers dark palette, reduced motion, 200% zoom, narrow-window containment, and the bubble closing on the resize that shrinks the viewport.
- Context menu: iframe 3/3 in both; top-frame item also verified in both (excluded-site extras test).

**Chrome MV3**

- Final-tree Chromium smoke: 26/26. Covers options defaults and persistence, same-language behavior, page-language variants, over-limit handling, contenteditable, input rejection, keyboard timing, immediate mode, replacement, exclusions, and scroll dismissal.
- Earlier Chrome compatibility runs with the same functional source covered popup 59/59, options 16/16, TLS-mocked provider 25/25, full release flow 42/42, context menu 6/6, and error/privacy 20/20. The only later source changes were the content-bubble picker focus fix and the static privacy paragraph; the final build was rechecked with the smoke suite above.

**Defects found and fixed**

- Firefox language picker: selecting a source or target language dismissed the bubble because focus fell to the document when the picker was removed, collapsing the page selection. `778904a` restored focus on selection, and `39860f6` centralized the invariant for every picker close, after the language label updates. Rechecked in both browsers with the 15/15 extras harness and the 27/27 matrix.
- In-extension privacy page: the page was missing the Firefox `websiteContent` declaration already present in `PRIVACY.md`. `83dc04a` added it to `public/privacy.html`; the options link and bundled page were rechecked in both browsers and in the Firefox archive.

No other product defects were found. The Firefox resize dismissal and the Speech Dispatcher notification that shrank the viewport during the visual run were environment/harness artifacts, not product failures; the harness clears the notification and retries successfully. The programmatic `browserAction.openPopup()` path used by an early popup harness did not preserve the page selection, but the real toolbar-button path does and is what the popup prefill harness now exercises.

Docs: `README.md` documents development, builds, temporary loading including the Flatpak archive path, AMO signing, permissions, privacy, and the accepted lint warning. `PRIVACY.md` and `LICENSE` are present, and the bundled privacy page is reachable from options and agrees with the policy. Static audit of `src/` found no `console.*`, storage, or history writes carrying selected text; the error/privacy harness confirmed the same at runtime.
