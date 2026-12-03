# Qriw Translate — v1 Specification

**Status:** ready-for-agent
**Date:** 2026-12-03
**Product:** Qriw Translate
**Tracker:** Local Markdown (`.scratch/qriw-translate/`)

---

## Problem Statement

People reading foreign-language pages constantly break flow: select text, copy it, switch to a translator tab or app, paste, read the result, then switch back. The Google Translate extension solves this with a selection icon and an in-page bubble, but it is Chrome-first, sends every selection to Google just to decide whether to show the icon, and is tied to Google's branding.

Firefox and Zen users need the same one-click selection workflow without a heavy dictionary panel, a full-page translation feature, or a privacy model that phones home on every selection. They also need the extension to respect the page they are reading: no layout breakage, no leaked page styles, no translation history, and no request until they explicitly ask for a translation.

---

## Solution

Qriw Translate is a Firefox/Zen extension that shows a small Qriw icon near a text selection. Clicking the icon opens an in-page bubble with the source text, detected language, translation, romanization, compact dictionary data, text-to-speech, copy actions, and a link to Google Translate.

The extension supports three selection modes (icon, immediate popup, or off), a local same-language heuristic with an override toggle, right-click translation, a toolbar popup for typed text, an options page, and per-site exclusions. Selected text is sent only when the user explicitly asks to translate. Qriw keeps no history, no analytics, and no persistent copy of selected text. The translation backend sits behind a provider interface so the unofficial Google endpoint can be replaced later without changing the UI.

---

## User Stories

### Selection and triggering

1. As a reader, I want to select a word or phrase and see a small Qriw icon, so that I can translate it without leaving the page.
2. As a reader, I want to click the Qriw icon and see the translation in an in-page bubble, so that I keep my reading context.
3. As a reader, I want to choose between "show icon", "immediately show popup", and "do nothing" selection modes, so that the extension matches how I like to work.
4. As a reader, I want the icon to appear after mouse selections, so that dragging, double-clicking a word, and triple-clicking a paragraph all work.
5. As a keyboard user, I want the icon to appear after a keyboard selection settles, so that Shift+Arrow and Ctrl/Cmd+A work without the icon flashing while I hold keys.
6. As a reader, I want selections inside iframes to work, so that embedded articles, comments, and widgets are translatable.
7. As a reader, I want selections inside contenteditable regions to work, so that I can translate text in editors and rich-text fields.
8. As a reader, I want selections in inputs, textareas, PDFs, and restricted browser pages to be ignored quietly, so that I am not shown broken UI.
9. As a reader, I want the icon positioned near the end of my selection and kept inside the viewport, so that it is easy to find and click.
10. As a reader, I want clicking the icon to not clear my selection, so that I can still see the source text I selected.
11. As a reader, I want a new selection to replace the open bubble and cancel the previous request, so that I do not have to close the old bubble first.
12. As a reader, I want the icon and bubble to close on outside click, Escape, page scroll, window resize, or selection collapse, so that they do not linger on the page.
13. As a reader, I want selections longer than 5,000 characters to show a clear limit message instead of translating, so that I understand why nothing happened.
14. As a reader, I want Qriw to stay out of the way on sites I exclude, so that automatic icons do not interrupt me there.
15. As a reader, I want the toolbar popup and right-click menu to keep working on excluded sites, so that I can still translate manually when I choose to.

### Same-language behavior

16. As a reader, I want Qriw to hide the icon when the page language already matches my target language, so that I am not interrupted by redundant translations.
17. As a reader, I want a "show icon even if the page is in my language" toggle, so that I can override the heuristic on mixed-language pages.
18. As a reader, I want a different-script selection to show the icon even on a same-language page, so that foreign words and names are still translatable.
19. As a privacy-conscious reader, I want Qriw to make no network request just to decide whether to show the icon, so that my browsing is not sent anywhere before I ask.
20. As a reader, I want a clear "this text is already in [language]" message when source and target match, so that I understand why the translation is redundant.

### Bubble and result presentation

21. As a reader, I want the bubble to show the source text, detected language, translation, romanization, dictionary entries, definitions, text-to-speech, copy actions, and a Google Translate link, so that one bubble covers my translation needs.
22. As a reader, I want the source block to collapse to a few lines with "Show more", so that long selections do not dominate the bubble.
23. As a reader, I want loading, error, retry, empty, and unsupported states in the bubble, so that I always know what is happening.
24. As a reader, I want to override the detected source language for the current bubble, so that I can correct a wrong detection.
25. As a reader, I want to override the target language for the current bubble, so that I can translate into a different language without changing my default.
26. As a reader, I want the target override to reset when the bubble closes, so that my primary language remains my normal default.
27. As a reader, I want a swap action, so that I can reverse the translation direction and translate the result back.
28. As a reader, I want the bubble to fit small viewports and scroll internally, so that it remains usable on narrow windows and small iframes.
29. As a reader, I want the bubble to follow system dark mode and render RTL text correctly, so that it is comfortable and readable in my environment.
30. As a reader, I want copy actions to show a short "Copied" confirmation or an inline error, so that I know whether the copy worked.
31. As a reader, I want text-to-speech to stop when I start another utterance or close the bubble, so that audio does not overlap.
32. As a reader, I want listen buttons hidden when no suitable voice exists, so that I do not see controls that cannot work.
33. As a reader, I want a "Never show on this site" action in the bubble, so that I can exclude a noisy site in one click.

### Right-click and toolbar popup

34. As a reader, I want a right-click "Translate selection with Qriw" menu item, so that I can translate without using the icon.
35. As a reader, I want right-click translation to work in iframes, so that embedded selections are covered.
36. As a reader, I want a toolbar popup where I can type or paste text, so that I can translate text that is not on a page.
37. As a reader, I want the toolbar popup prefilled with my current selection, so that I can continue from the page without copying and pasting.
38. As a reader, I want the prefilled selection to translate automatically once when the popup opens, so that I do not have to click Translate again.
39. As a reader, I want the popup to translate on a short typing debounce and on Ctrl/Cmd+Enter, so that it feels responsive.
40. As a reader, I want a character counter and the same 5,000-character cap in the popup, so that I know the limit before I hit it.
41. As a reader, I want the popup to start empty on restricted pages or when no content script is available, so that it does not show a broken prefill.

### Options and settings

42. As a user, I want to choose my primary language from a searchable list with English and native names, so that translations default to the language I actually read.
43. As a user, I want to choose the selection mode in options, so that the extension behaves consistently across sites.
44. As a user, I want to toggle the same-language icon behavior in options, so that I control when Qriw interrupts me.
45. As a user, I want to add and remove excluded sites in options, so that I can undo an exclusion or add one manually.
46. As a first-time user, I want a welcome banner that explains the selection flow and the privacy model, so that I understand what the extension does before using it.
47. As a user, I want settings to save automatically with a small confirmation, so that I do not have to manage a save button.
48. As a user, I want a reset-to-defaults action with confirmation, so that I can recover from a bad configuration.
49. As a user, I want the options page to follow system dark mode, so that it is comfortable to use.
50. As a user, I want an in-extension privacy page and a clear "not affiliated with Google" note, so that I understand the data flow and the project's independence.

### Privacy, security, and errors

51. As a privacy-conscious user, I want only the selected text, source language, and target language sent to the translation provider, so that my URLs, page titles, and browsing history stay private.
52. As a privacy-conscious user, I want no translation history, analytics, telemetry, or remote configuration, so that there is nothing persistent to leak.
53. As a privacy-conscious user, I want excluded sites stored locally rather than synced, so that browsing-adjacent data stays on my device.
54. As a security-conscious user, I want all API and user text rendered with safe DOM APIs, so that a malicious page cannot inject markup or scripts into the Qriw UI.
55. As a security-conscious user, I want no eval, remote scripts, or user-supplied endpoints, so that the extension's behavior is auditable and fixed.
56. As a user, I want clear messages for offline, timeout, rate-limit, unsupported-language, malformed-response, and too-long cases, so that I can recover without reading a stack trace.

### Development and delivery

57. As a developer, I want a single translation-provider interface, so that the Google free endpoint can be replaced later without changing the UI.
58. As a developer, I want TypeScript strict mode, WXT, Vitest, ESLint, and Prettier, so that the codebase stays maintainable.
59. As a developer, I want tests at a small number of high-value seams, so that behavior is protected without coupling tests to implementation details.
60. As a developer, I want Firefox MV2 and Chrome MV3 builds from the same source, so that Zen/Firefox work today and Chrome remains a compatibility target.
61. As a developer, I want documented build, temporary-load, and AMO signing steps, so that I can install and ship the extension without guesswork.
62. As a maintainer, I want minimal permissions and a Firefox data-collection declaration, so that AMO review is straightforward and the privacy claims are accurate.
63. As a maintainer, I want README, PRIVACY, MIT license, and an in-extension privacy page, so that the project is complete and its data practices are disclosed.

---

## Implementation Decisions

### Product behavior

- Three selection modes, default **Show icon**: show icon, immediately show popup, or do nothing automatically. The toolbar popup and context menu still work in every mode.
- The icon is a 24 × 24 px circular button near the end of the selection, offset about 6 px, with viewport collision handling. It is rendered in a Shadow DOM host with a very high z-index and pointer events managed so it never blocks the page outside Qriw UI.
- The bubble is a compact 360 px card, capped at the viewport width minus margins and 70 vh tall, with an independently scrolling content area. It prefers below-left placement, flips above or left when needed, and clamps to 8 px viewport margins.
- The bubble contains: header with close; source/target language row with swap; read-only source block collapsed to about four lines with "Show more", copy, and listen; translation block with loading, romanization, copy, listen, error/retry; dictionary block for single words; footer with "Open in Google Translate" and "Never show on this site".
- Dictionary data is limited to three alternatives per part of speech, two definitions per part of speech, and six definitions total. The block is hidden entirely when the provider returns none.
- The source language is auto-detected by default with a per-bubble override. The target defaults to the primary language and can be overridden per bubble or popup; the override resets when the bubble closes. "Set as default" exists only in options.
- Swap moves the current translation into the source block, sets the new source to the previous target, sets the new target to the previous source, and translates again.
- The bubble closes on outside click, Escape, page scroll, window resize, selection collapse, or the close button. Scrolling inside the bubble does not close it. No dragging, pinning, or resizing in v1.
- The icon remains visible while the bubble is open and the bubble is anchored beside it.
- Copy prefers the Clipboard API and falls back to a temporary textarea plus `execCommand('copy')`. It shows "Copied" for about 1.5 seconds or a small inline error.
- Text-to-speech uses the browser's `speechSynthesis` API in the content script, listens for `voiceschanged`, picks a matching voice when available, falls back to the default voice, hides listen buttons when no voice exists, and cancels speech when a new utterance starts or the bubble closes.
- The "Open in Google Translate" link opens a new tab with the detected source, target, and encoded text, using `noopener,noreferrer`.
- The context menu item is "Translate selection with Qriw", appears only for selection contexts, sends the text and frame ID to the content script in that frame, and fails silently with a generic warning on restricted pages.
- The toolbar popup is about 380 px wide and 500 px tall. It has a textarea with a 5,000-character counter, source/target controls, swap, translate, result actions, loading/error/empty states, and an options gear. It auto-translates a prefilled selection once, translates on a 400 ms typing debounce and Ctrl/Cmd+Enter, and starts empty when no content script is available.
- Selection prefill is best-effort: try the top frame first, then all frames via the browser's script-execution API, and use the first non-empty selection.
- The options page has a first-run welcome banner, translation settings, excluded sites, and an about/privacy section. Settings auto-save with a "Saved" toast. Reset restores the primary language from the browser UI language when supported (otherwise English), the icon mode, the same-language toggle off, and clears excluded sites while preserving the welcome flag.
- Excluded sites suppress automatic icon/popup behavior and auto mode, but manual translation from the toolbar and context menu still works. The bubble's "Never show on this site" action adds the current hostname to a local list.
- The maximum selection/text length is 5,000 characters. Longer selections show a compact message and are not sent. The popup enforces the same cap.
- The UI language is English in v1. The bubble chrome stays LTR while source, translation, and dictionary text use `dir="auto"` for RTL content.

### Visual design

- The Qriw mark is an original teal rounded square containing a white stylized "Q" whose tail becomes a small translation arrow. No Google logo, colors, or trade dress. Toolbar icon PNGs at 16/32/48/128 px are generated from the SVG.
- Light/dark tokens: surface `#ffffff` / `#111827`; text `#111827` / `#f9fafb`; muted `#6b7280` / `#9ca3af`; border `#e5e7eb` / `#374151`; hover `#f3f4f6` / `#1f2937`; accent `#0f766e` / `#2dd4bf`; accent text `#ffffff` / `#042f2e`; error `#b91c1c` / `#fca5a5`.
- Typography uses the system UI stack: body 14 px / 1.45, translation 15 px / 1.5, meta 12 px. The bubble radius is 12 px, buttons 8 px, and the icon is a 24 px circle. The shadow is `0 12px 32px rgba(0,0,0,.18), 0 2px 8px rgba(0,0,0,.08)`.
- Animation is a 120 ms fade/scale and respects `prefers-reduced-motion`. Focus rings are a 2 px accent outline with 2 px offset. Text and controls meet WCAG AA contrast.

### Same-language heuristic

The decision is local and cheap; no network request is made before the user asks to translate.

1. If the "show icon even if the page is in my language" toggle is on, show.
2. If the page's `lang` is missing or unrecognized, show.
3. If the page language matches the primary language by base code, compare the selection's dominant script with the target language's script(s). A different script shows; the same script hides.
4. Otherwise, show.

The heuristic is intentionally conservative. Mixed-language pages and short Latin phrases on a same-language page can produce false negatives; the toggle is the escape hatch. If the provider later detects that source equals target, the bubble shows "This text is already in [language]" instead of a redundant translation.

### Selection policy

The selection policy is a pure decision from a selection context to an action. Inputs include the selected text, page language, primary language, same-language toggle, whether the host is excluded, the selection mode, and whether the event came from inside Qriw UI. Outputs are: ignore, show icon, auto-open, or show the too-long message.

Rules:

- Wait about 120 ms after `mouseup` or `keyup` for the selection to settle.
- Ignore empty, whitespace-only, and collapsed selections.
- Ignore selections longer than 5,000 characters, but show the limit message at the selection.
- Ignore events whose composed path includes the Qriw shadow host.
- Ignore automatic behavior on excluded sites.
- Prevent `mousedown` on the icon from clearing the selection.
- A new selection replaces the bubble content and cancels the previous request.
- Close on selection collapse, outside click, Escape, page scroll, or window resize.

### Modules and contracts

- **Translation provider**: a single async `translate(request, signal)` contract. The request contains text, source (`auto` or a language code), and target. The normalized result contains the translation, detected source, optional source and target romanization, optional dictionary groups, optional definition groups, and the provider identifier. The Google free endpoint is the only v1 implementation. The UI never calls the provider directly.
- **Translation service**: owns the provider, the in-memory LRU cache, request cancellation, and the typed message handler used by content and popup. The cache key is `source|target|text`, holds about 50 entries, expires after about 10 minutes, and is never persisted.
- **Settings repository**: typed settings with defaults, validation, versioning, and a sync-to-local fallback. Primary language, selection mode, and same-language toggle use sync storage with local fallback. Excluded sites and the welcome flag use local storage only. Reset preserves the welcome flag.
- **Language catalog**: a bundled list of language codes, English names, native names, RTL flags, and scripts. Codes are normalized to what the endpoint accepts. Search matches English and native names. The catalog is the UI source of truth; no runtime language-list request.
- **Geometry**: a pure placement function that takes an anchor rectangle, viewport size, and element size, and returns a position after flipping and clamping.
- **Messaging**: typed request and response messages with a `requestId` so stale responses can be ignored. The background validates message shape and text length. Selected text never appears in logs or error messages.
- **Content UI**: one Shadow DOM host per frame, created on demand, with `:host { all: initial; }` and scoped styles. The host is fixed and full-viewport with pointer events disabled; icon and bubble children re-enable pointer events. The host is removed when empty.
- **Popup**: the toolbar surface. It uses the same provider messages and error mapping as the bubble and does not change the primary language when its target is overridden.
- **Options**: the settings surface. It reads and writes the settings repository, renders the welcome banner once, provides reset, privacy, and about information, and uses the bundled language catalog.
- **Privacy page**: a static, self-contained page linked from options, with no remote assets or scripts.
- **Context menu**: created on install and startup, selection contexts only, static label, no page-translation item.
- **TTS and copy**: content-side capabilities with no extra network calls or permissions beyond `clipboardWrite`.

### Translation provider contract

- The endpoint is the fixed `https://translate.googleapis.com/translate_a/single` endpoint. Requests are POSTed as form data with `client=gtx`, `sl`, `tl`, `dt=t`, `dt=bd`, `dt=md`, `dt=rm`, and `q`. POST avoids URL-length limits for long selections.
- The response shape is not a documented contract. The parser concatenates translation segments, reads the detected source, reads romanization from the null-leading segment array, reads dictionary groups when present, and reads definitions when present. Missing or malformed sections degrade gracefully to translation-only.
- Request timeout is 15 seconds via `AbortController`. One automatic retry is allowed for transient network errors or 5xx responses with a short backoff. There is no automatic retry for 429 or other 4xx responses; the user sees a rate-limit/error message and a manual Retry button.
- Stale requests are cancelled or ignored when the selection, text, or languages change.
- Debounce values are about 120 ms for the selection icon, 250 ms for auto mode, and 400 ms for popup typing.
- Error mapping covers offline/network failure, timeout, HTTP 429, unsupported language, empty text, text over 5,000 characters, malformed response, and source equal to target. Each has a specific user-facing message and no raw stack trace.
- The provider is unofficial and may rate-limit, change, or block. The provider abstraction, clear errors, manual retry, cache, and documented risk are the mitigation.

### Error messages

| Condition | User-facing message |
|---|---|
| Offline or network failure | "Couldn't reach the translation service. Check your connection." |
| Timeout | "The translation took too long. Try again." |
| HTTP 429 | "Google is rate-limiting Qriw. Wait a moment and try again." |
| Unsupported language | "This language isn't supported by the current provider." |
| Empty or whitespace text | No request; hide the bubble and icon. |
| Text over 5,000 characters | "Selection is too long (max 5,000 characters)." |
| Malformed response | "The translation service returned an unexpected response." |
| Source equals target | "This text is already in [language]." |

### Data, privacy, and security

- Only the selected or typed text, source language, and target language are sent. No URL, page title, tab history, browsing activity, or user identifier is sent.
- Text is sent only when the user clicks the icon, auto mode is enabled and a supported selection settles, the user submits text in the popup, the user chooses the context-menu action, or the popup auto-translates a prefilled selection the user opened.
- Text is not sent to decide whether to show the icon, on hover, on page load, for analytics, or to any endpoint other than the configured provider.
- The extension stores no selected text or translation history. The background cache is memory-only.
- Preferences are versioned and validated. Unknown or invalid values fall back to defaults. A sync failure falls back to local storage and does not break the extension.
- Manifest intent: `storage`, `contextMenus`, `activeTab`, and `clipboardWrite` permissions; `scripting` only for the Chrome MV3 build; host permission only for the translation endpoint; content scripts on all URLs with all frames; Firefox data-collection declaration for `websiteContent`; a placeholder extension ID that must be unique and stable before signing; minimum Firefox version 140.
- The extension does not request `tabs`, `webRequest`, `webNavigation`, `notifications`, `offscreen`, `unlimitedStorage`, `downloads`, `history`, `bookmarks`, or `cookies`.
- All API and user text is rendered with `textContent` or safe DOM APIs, never `innerHTML` with untrusted content. No `eval`, `new Function`, remote scripts, or remotely hosted code. External links use `rel="noopener noreferrer"`. Runtime messages are validated by shape and type. The endpoint is fixed and never user-supplied.
- The content script reads only the current selection, not arbitrary page content.

### Build and delivery

- WXT with Vite, TypeScript strict mode, vanilla DOM and Shadow DOM, pnpm, Node 24, Vitest, ESLint, and Prettier. MIT license.
- Firefox MV2 is the primary build for Firefox 161 and Zen 1.24.3b. Chrome MV3 is a smoke-tested compatibility build and is not published in v1.
- Both builds share the provider, parser, settings, language, geometry, messaging, and UI code. WXT handles manifest differences.
- Deliverables: README with development/build/temporary-load/signing instructions, PRIVACY.md, LICENSE, and the in-extension privacy page. No CI in v1; local scripts only.
- AMO unlisted signing is documented but deferred until credentials exist. Temporary loading through `about:debugging` is the development path. No self-hosted update manifest in v1.

---

## Testing Decisions

### What makes a good test

Tests verify behavior through public seams, not implementation details. A test should read like a specification of a capability and survive a refactor that preserves behavior. Expected values must come from an independent source of truth: a known-good literal, a worked example, the spec, or a captured provider fixture. Tests must not recompute the expected value the way the implementation does, and must not mock internal collaborators or assert against private state. Work in one vertical slice at a time: one failing test, one minimal implementation, repeat. Refactoring belongs to review, not the red-green loop.

### Agreed seams

The user chose **core service plus pure helpers**. The spec commits to these seams:

1. **Core translation seam** — the translation service's public `translate` operation, with a fake `fetch`. This covers request construction, response parsing, normalization, cache behavior, timeout, retry, cancellation, and error mapping. This is the primary integration seam and the highest useful boundary for the translation path.
2. **Selection policy seam** — the pure decision function that maps a selection context to an action. This covers trigger rules, same-language behavior, excluded sites, the 5,000-character limit, and ignoring events from Qriw's own UI.
3. **Settings repository seam** — load, save, validate, and reset through a fake storage adapter. This covers defaults, invalid values, sync fallback, local-only keys, and reset behavior.
4. **Geometry seam** — the pure placement function. This covers below/above flipping, horizontal clamping, and viewport edges.
5. **Language catalog seam** — data invariants and search over the bundled catalog. This covers unique codes, native names, RTL flags, script data, and English/native search.

The content script's DOM rendering, Shadow DOM isolation, TTS, clipboard, context menu, popup prefill, and options interactions are verified through the manual matrix rather than DOM unit tests in v1. If UI state grows complex, add a pure bubble-state reducer seam instead of testing DOM internals.

### Parser fixtures

The parser tests use sanitized captures from the live endpoint:

- English phrase to Arabic, translation-only.
- English word to Arabic with dictionary and definitions.
- Arabic word to English with source romanization.
- Response with no dictionary data.
- Empty translation segments.
- Malformed or missing sections.
- HTML entities in the source or translation.
- HTTP 429, timeout, offline, and malformed JSON cases for error mapping.

### Prior art

This is a greenfield repo, so there are no existing tests to mirror. The closest prior art is the live endpoint captures recorded during design; those become the parser fixtures. Use table-driven tests for parser and script cases, and a fake browser storage adapter for settings. Avoid browser automation for v1; the manual matrix is the UI safety net.

### Build and manual checks

- Typecheck, unit tests, Firefox build, Chrome build, and `web-ext lint` on the Firefox output.
- Manual matrix in Firefox 161 and Zen 1.24.3b: all three selection modes; same-language toggle on/off; page `lang` present/missing; mixed-script selection; normal text, links, contenteditable, iframes, keyboard selection; single word, phrase, long text, RTL source/target, non-Latin script; bubble loading/success/error/retry/copy/TTS/swap/source override/target override/close behavior; context menu in top frame and iframe; popup empty/typed/prefilled/iframe/restricted; options language search/mode/toggle/excluded sites/reset/first-run banner; dark mode, reduced motion, 200% zoom, narrow window; excluded-site behavior; restricted pages; offline, 429, and timeout simulation; no selected text in console logs and no persistent history.
- Chrome MV3 smoke test: load unpacked, translate a selection, open the popup, confirm the core flow.

### Acceptance criteria

A v1 build is accepted when:

1. Selecting a word or phrase on a normal page shows the Qriw icon within about 150 ms; clicking it shows the bubble and the translation to the primary language.
2. All three selection modes work, and the same-language toggle behaves as specified.
3. The bubble shows source text, detected language, translation, romanization when available, compact dictionary/definitions for single words, TTS, copy, open-in-Google-Translate, target override, and swap.
4. Right-click translation works in the top frame and in iframes.
5. The toolbar popup translates typed text and prefills the current selection when available.
6. The options page persists primary language, mode, toggle, and excluded sites; the first-run banner appears once.
7. Excluded sites suppress automatic icon/popup but not manual translation.
8. No selected text is sent before an explicit translation action; no history is stored; no selected text appears in logs.
9. The bubble closes on outside click, Escape, scroll, resize, and selection collapse; internal bubble scrolling still works.
10. Dark mode, RTL text, keyboard selection, iframe selection, the 5,000-character limit, offline errors, and 429 errors are handled gracefully.
11. The Firefox MV2 build loads in Firefox 161 and Zen 1.24.3b; the Chrome MV3 build loads unpacked; `web-ext lint` is clean or only has documented warnings.
12. README, PRIVACY.md, MIT license, and the in-extension privacy page are present.

---

## Out of Scope

- Full-page translation or replacing page text in place.
- Translation inside `<input>` and `<textarea>` selections.
- Firefox's built-in PDF viewer, `about:` pages, `chrome://` pages, AMO pages, and other restricted pages.
- Mobile Firefox.
- Translation history, favorites, flashcards, accounts, or synced translated text.
- Analytics, telemetry, crash reporting, or remote configuration.
- AI features, image translation, document translation, or page summaries.
- Publishing to the Chrome Web Store; the Chrome MV3 build is a smoke-tested compatibility target only.
- Automatic updates hosted by the project.
- File uploads, documents, or images.
- Dragging, pinning, or resizing the bubble.
- A manual theme setting; v1 follows system dark mode.
- Additional UI locales; v1 is English.
- Per-language defaults, per-site target overrides, inline replacement, side-by-side bilingual mode, and public listings with automated releases.
- Public AMO/Chrome listings in v1.

---

## Further Notes

### Risks and limitations

| Risk | Mitigation |
|---|---|
| The Google free endpoint is unofficial and may rate-limit, change, or block | Provider abstraction; clear errors; manual retry; memory cache; documented risk |
| The same-language heuristic is imperfect | Toggle; provider fallback message; documented mixed-language limitation |
| Iframe bubbles can be clipped by a small iframe | Documented limitation; acceptable for v1 |
| TTS voices may be missing on Linux | Hide listen buttons when no voice exists; no extra service |
| Broad host permissions and a remote API may draw AMO scrutiny | Minimal permissions, data declaration, privacy policy, no analytics |
| MV2 is legacy | Mozilla still supports it; WXT can switch to MV3 later |
| The Chrome build is not tested at scale | Smoke test only; not published in v1 |
| Google endpoint terms and privacy | Disclose clearly; personal use; not affiliated with Google |

### References

Verified during design on 2026-12-02:

- Google Translate extension behavior and options; unpacked v2.0.18 inspected locally.
- Firefox MV3 host-permission behavior since Firefox 127.
- Firefox MV2 support status.
- Firefox data-collection permissions for new AMO submissions since 2025-11-03.
- WXT framework documentation.
- Zen browser extension compatibility: Firefox add-ons and temporary add-ons only; no Chrome Web Store.
- Live POST/GET tests against the Google free translation endpoint for translation, detected language, dictionary, definitions, and romanization.
- Google Cloud Translation pricing for a future official provider: 500K characters/month free; billing account required.

### Review checklist

The original review checklist is preserved here. These decisions are treated as accepted for ticketing; correct any before implementation:

- [ ] Three selection modes, default icon.
- [ ] Same-language check is local (no network pre-check) with the Google-style toggle.
- [ ] Compact rich bubble; read-only source; temporary target override; swap; set-default only in options.
- [ ] Support page text, iframes, keyboard selections; not inputs/textareas or PDFs.
- [ ] Per-site disable + first-run welcome; no history; automatic dark mode.
- [ ] Qriw teal neutral card; original icon; not a Google clone.
- [ ] Google free endpoint behind a provider interface; 5,000-character cap; memory-only cache.
- [ ] WXT + TypeScript + vanilla UI; Firefox MV2 + Chrome MV3; pnpm.
- [ ] Minimal permissions; `websiteContent` data declaration; privacy policy.
- [ ] Unit tests + manual Firefox/Zen matrix; git + README + PRIVACY.md + MIT.
- [ ] Signing documented; temporary loading until AMO credentials are available.
- [ ] Out-of-scope list and acceptance criteria are correct.

### Delivery note

The old spec suggested a horizontal build order (provider/parser, settings, content UI, background, popup/options, branding, docs, manual pass). For agent work, `to-tickets` should re-slice this into demoable vertical slices. The suggested order is a dependency hint, not a mandate. The first slice should produce a loadable extension with a visible selection icon; later slices add translation, bubble controls, settings, popup, context menu, privacy, and polish.
