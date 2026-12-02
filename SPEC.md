# Qriw Translate — v1 Specification

**Status:** Draft for review
**Date:** 2026-12-02
**Product:** Qriw Translate
**Target browsers:** Firefox 161+ and Zen 1.24.3b+ (Firefox MV2 build); Chrome/Edge MV3 build kept working but not published in v1
**Distribution:** Personal use; unlisted AMO signing when ready; temporary loading during development
**Repo:** `/home/oxcodexo/repositories/qriw`

---

## 1. Summary

Qriw Translate is a Firefox/Zen extension that translates selected text into the user's primary language. Selecting a word or phrase shows a small Qriw icon next to the selection. Clicking it opens an in-page bubble with the source text, detected language, translation, romanization, compact dictionary data for single words, text-to-speech, copy actions, and a link to Google Translate.

The behavior intentionally mirrors the current Google Translate extension's selection workflow:

- three selection modes: clickable icon, immediate popup, or nothing;
- a "show icon even if the page is in my language" toggle;
- right-click translation;
- a toolbar popup for typed text;
- a rich but compact result bubble.

Full-page translation is out of scope because Firefox/Zen already provide native page translation and Google removed it from its extension.

The extension is not affiliated with Google. It uses Google's public-but-unofficial translation endpoint behind a provider interface so the backend can be replaced later.

---

## 2. Goals

1. Make translating a selected word or phrase a one-click action on any normal web page.
2. Match the useful selection behaviors of the Google Translate extension without copying its branding.
3. Keep the UI fast, small, readable on arbitrary pages, and isolated from page CSS.
4. Send selected text only when the user asks for a translation; never send it merely to decide whether to show the icon.
5. Be private by default: no history, no analytics, no telemetry, no remote code, no persistent copy of selected text.
6. Be maintainable: TypeScript, a provider abstraction, unit-tested parsing/heuristics, and a documented build/signing flow.

---

## 3. Non-goals (v1)

- Full-page translation or replacing page text in place.
- Translation inside `<input>` and `<textarea>` selections.
- Firefox's built-in PDF viewer, `about:` pages, `chrome://` pages, AMO pages, or other restricted pages.
- Mobile Firefox.
- Translation history, favorites, flashcards, accounts, or sync of translated text.
- Analytics, telemetry, crash reporting, or remote configuration.
- AI features, image translation, document translation, or page summaries.
- Publishing to the Chrome Web Store. The Chrome MV3 build is a smoke-tested compatibility target only.
- Automatic updates hosted by us. Updates are manual for the personal-use build.

---

## 4. Users and environments

| Environment | Version | Notes |
|---|---|---|
| Firefox | 161.0 (Flatpak) | Primary development/test browser |
| Zen | 1.24.3b (Flatpak) | Firefox-based; supports Firefox add-ons only |
| Chrome/Edge | Current | MV3 build smoke test; not published in v1 |
| OS | Linux | TTS voice availability depends on the system |

Zen does not support Chrome Web Store extensions. It installs Firefox add-ons and temporary add-ons through `about:debugging`, which is how v1 will be tested.

---

## 5. Product behavior

### 5.1 Selection modes

The options page exposes the same three modes as Google's extension. Default: **Show icon**.

| Mode | Behavior |
|---|---|
| **Show icon** (default) | After a non-collapsed selection settles, show a small Qriw icon near the selection. Clicking it opens the bubble and starts translation. |
| **Immediately show popup** | After a short debounce, open the bubble in a loading state and start translation without an icon click. |
| **Don't show icon or popup** | Do nothing automatically on selection. The toolbar popup and right-click menu still translate. |

The mode applies to normal page text, iframes, and keyboard selections. It does not apply to text inputs/textareas (unsupported) or restricted pages.

### 5.2 Selection triggers and surfaces

**Supported:**

- Normal page text: paragraphs, headings, links, list items, table cells, and `contenteditable` regions.
- Iframes: content script runs in all frames; each frame renders its own icon/bubble.
- Keyboard selections: Shift+Arrow, Ctrl/Cmd+A, and similar selection gestures. The icon appears after keyup, not while keys are held.
- Mouse selections: drag, double-click a word, triple-click a paragraph.
- Mixed-script and RTL text.

**Not supported:**

- `<input>` and `<textarea>` selections.
- PDF viewer.
- Restricted pages (`about:`, `chrome://`, `view-source:`, AMO, browser settings pages).
- Closed shadow DOM selections (best-effort only).
- Selections spanning multiple frames.

**Trigger rules:**

- Wait ~120 ms after `mouseup`/`keyup` for the selection to settle.
- Ignore empty, whitespace-only, and collapsed selections.
- Ignore selections longer than 5,000 characters, but show a compact "Selection is too long (max 5,000 characters)" message at the selection.
- Ignore events whose `composedPath()` includes the Qriw shadow host.
- Ignore pages in the excluded-sites list for automatic icon/popup behavior.
- Clicking the icon must not clear the selection (`mousedown` is prevented).
- Selecting new text while a bubble is open replaces the bubble content and cancels the previous request.
- Collapsing the selection, clicking outside, pressing Escape, scrolling the page, or resizing the window closes the icon/bubble.

### 5.3 Same-language heuristic

Google sends every selection to its server to decide whether to show the icon. Qriw does **not**. It decides locally and adds the Google-style toggle:

> **Show icon even if the page is in my language** (default: off)

Heuristic, in order:

1. If the toggle is on, show.
2. If the page's `lang` is missing or unrecognized, show.
3. If the page language matches the primary language (base code comparison, e.g. `ar` vs `ar-SA`), check the selection's dominant script against the target language's script(s):
   - Different script → show (e.g. an English word on an Arabic page targeting Arabic).
   - Same script → hide.
4. Otherwise, show.

The heuristic is intentionally conservative and cheap. It is not a full language detector. Mixed-language pages and short Latin phrases on a same-language page can produce false negatives; the toggle is the escape hatch. If the API later detects that the source equals the target, the bubble shows "This text is already in [language]" instead of a redundant translation.

No network request is made before the user clicks the icon (or before auto mode fires, which the user explicitly enabled).

### 5.4 Icon

- A 24 × 24 px circular button with the Qriw mark, teal accent, white glyph, subtle shadow, and hover/focus states.
- Positioned near the end of the selection (last client rect), offset ~6 px, with viewport collision handling (flip above/left if needed).
- Rendered inside a Shadow DOM host with `position: fixed`, maximum z-index, and `pointer-events` managed so it never blocks the page outside the icon/bubble.
- Appears only for supported, non-collapsed selections.
- Clicking opens the bubble; the icon remains visible while the bubble is open, or is replaced by the bubble anchored at the same point. Final choice: keep the icon visible and anchor the bubble beside it; the bubble has its own close button.
- Hidden when the bubble closes, the selection collapses, or the page is excluded.

### 5.5 Bubble

A compact rich card, not a full dictionary panel.

**Layout (top to bottom):**

1. **Header**: small Qriw mark, "Qriw Translate" label, close button.
2. **Language row**: source language (detected or overridden), swap button, target language selector.
3. **Source block**: read-only selected text, collapsed to ~4 lines with "Show more", copy and listen buttons.
4. **Translation block**:
   - Loading skeleton while fetching.
   - Translation text, `dir="auto"`.
   - Romanization under the relevant text when available.
   - Copy and listen buttons.
   - Error state with a Retry button.
5. **Dictionary block** (single words only, when data exists):
   - Up to 3 alternatives per part of speech.
   - Up to 2 definitions per part of speech, max 6 total.
   - Hidden entirely when the API returns no dictionary data.
6. **Footer**:
   - "Open in Google Translate" link.
   - "Never show on this site" action.
   - Small "Not affiliated with Google" note is in the options/about page, not the bubble.

**Dimensions and behavior:**

- Width: 360 px, capped at `calc(100vw - 24px)`.
- Max height: 70 vh; content area scrolls independently.
- Border radius 12 px; 1 px border; soft shadow; 12–16 px padding.
- Positioned near the selection/icon, preferring below and left-aligned; flips above/left when needed; clamped to 8 px viewport margins.
- Closes on outside click, Escape, page scroll, window resize, selection collapse, or close button. Scrolling inside the bubble does not close it.
- No dragging, pinning, or resizing in v1.
- Loading state: skeleton lines plus "Translating…"; actions disabled.
- Error state: friendly message, Retry button, and no raw stack traces.
- Empty/unsupported state: "No translation found" or "This text is already in [language]".
- Copy feedback: button label changes to "Copied" for ~1.5 s.
- TTS: speak source and translation independently; stop previous speech when starting a new one or closing the bubble; hide listen buttons when no suitable voice exists.

### 5.6 Language controls

- **Source**: auto-detected by default. The detected language is shown; a small source selector lets the user override it for the current bubble.
- **Target**: defaults to the primary language from options. The bubble selector changes the target for the current bubble only. Closing the bubble resets to the primary language.
- **Swap**: moves the current translation into the source block, sets the new source to the previous target, sets the new target to the previous source, and translates. This mirrors the familiar Google Translate swap behavior.
- **Set as default**: only in the options page. Changing the primary language there affects new translations, not an open bubble.
- The language list is bundled, searchable in options, and shows English name plus native name. The bubble uses a compact searchable list or native select with the same data.
- `dir="auto"` on all source/translation/dictionary text so RTL languages render correctly. The bubble chrome stays LTR because the UI language is English.

### 5.7 Text-to-speech

- Uses the browser's `speechSynthesis` API in the content script.
- Picks a voice matching the text's language when available; falls back to the default voice.
- Listens for `voiceschanged` because voice lists load asynchronously.
- Hides listen buttons when no voice is available for that language.
- Cancels speech when starting a new utterance or closing the bubble.
- No Google TTS endpoint, no extra network call, no extra permission.

### 5.8 Copy

- Copies source or translation to the clipboard.
- Prefers `navigator.clipboard.writeText`.
- Falls back to a temporary textarea + `document.execCommand('copy')` when the Clipboard API is unavailable.
- `clipboardWrite` permission is requested for reliability.
- Shows "Copied" feedback; failures show a small inline error.

### 5.9 Open in Google Translate

- Opens a new tab: `https://translate.google.com/?sl=<source>&tl=<target>&text=<encoded>&op=translate`.
- Uses the detected source when available; `auto` if unknown.
- `noopener,noreferrer`.
- The link is a convenience only; Qriw does not embed Google Translate or use its branding.

### 5.10 Right-click menu

- Context menu item: **"Translate selection with Qriw"**.
- Only shown for `selection` contexts.
- On click, sends the selected text and `frameId` to the content script in that frame; the content script opens the bubble at the current selection.
- If the content script is unavailable (restricted page), the action fails silently and logs only a generic warning (no selected text).
- A static label is used; it does not change with the primary language.
- No page-translation menu item.

### 5.11 Toolbar popup

- Opens from the Qriw toolbar icon.
- Width ~380 px; max height ~500 px.
- Header: Qriw mark, "Qriw Translate", options gear.
- Source textarea: auto-focus when empty; prefilled with the current selection when one is available; 5,000-character counter; clear button.
- Language row: source (auto or override), swap, target (defaults to primary; temporary override).
- Translate button; also translates on a 400 ms debounce after typing, and on Ctrl/Cmd+Enter.
- Result area: translation, romanization, copy, listen, "Open in Google Translate".
- Empty state: "Type or paste text to translate."
- Error and loading states match the bubble.
- If a selection was prefilled, translate it once automatically when the popup opens (the user opened the popup explicitly).
- If the page is restricted or the content script is unavailable, start empty.
- Selection prefill is best-effort across frames: try the top frame first, then all frames via `tabs.executeScript` (MV2) or `scripting.executeScript` (MV3). Pick the first non-empty selection.
- The popup's target override does not change the primary language.

### 5.12 Options page

Sections:

1. **Welcome banner** (first run only):
   - "Select text on any page, then click the Qriw icon."
   - One-paragraph privacy note: selected text is sent to Google only when you translate; Qriw keeps no history.
   - "Got it" button; sets `welcomeSeen` locally.
2. **Translation**:
   - Primary language: searchable list with English and native names.
   - "When I select a word or phrase": three radio options (icon / immediate popup / nothing).
   - "Show icon even if the page is in my language" checkbox.
3. **Sites**:
   - Excluded sites list with remove buttons.
   - Input to add a hostname manually.
   - Note: "Manual translation from the toolbar or right-click menu still works on excluded sites."
4. **About**:
   - Version.
   - Privacy policy link (in-extension page).
   - "Qriw Translate is not affiliated with Google. Translation data is processed by Google."
   - Reset to defaults (with confirmation).
   - No telemetry/analytics toggles because none exist.

Behavior:

- Auto-save on change; a small "Saved" toast confirms.
- Reset restores: primary language = browser UI language if supported, else English; mode = icon; same-language toggle = off; excluded sites cleared. The welcome flag is preserved.
- The page follows system light/dark mode and uses the same teal/neutral design.
- First run opens the options page with `?welcome=1`; the primary language is preselected from `browser.i18n.getUILanguage()` when supported, else English.

### 5.13 Excluded sites

- Quick action in the bubble footer: **"Never show on this site"**.
- Adds `location.hostname` to a local list and closes the bubble.
- The options page lists and removes entries, and allows manual addition.
- Excluded sites suppress the automatic icon/popup and auto mode.
- The toolbar popup and right-click menu remain available for manual translation.
- Stored locally, not synced, because a site list is browsing-adjacent data.

### 5.14 Limits

- Maximum selection/text length: **5,000 characters** (Google's extension limit).
- Longer selections show a clear message and are not sent.
- The toolbar textarea enforces the same cap and shows a counter.
- No file uploads, documents, or images.

---

## 6. Data and privacy

### 6.1 Data flow

```
Selected text (page)
  → content script (local UI, local same-language heuristic)
  → background script message
  → POST https://translate.googleapis.com/translate_a/single
  → parsed result
  → bubble / toolbar popup
```

- Only the selected/typed text, source language, and target language are sent.
- No URL, page title, tab history, browsing activity, or user identifier is sent.
- The Google endpoint may process the text under Google's terms and privacy policy.
- The extension itself stores no selected text.
- The background cache is in memory only and is best-effort; it disappears when the background page/service worker unloads.

### 6.2 When text is sent

Text is sent only when:

1. The user clicks the Qriw icon.
2. Auto mode is enabled and a supported selection settles (the user opted into this mode).
3. The user submits text in the toolbar popup.
4. The user chooses "Translate selection with Qriw" from the context menu.
5. The toolbar popup opens with a prefill and auto-translates it (the user opened the popup).

Text is **not** sent:

- to decide whether to show the icon;
- on hover;
- on page load;
- for analytics or telemetry;
- to any endpoint other than the configured translation provider.

### 6.3 Storage

| Data | Storage | Synced? | Notes |
|---|---|---|---|
| Primary language | `storage.sync` (local fallback) | Yes, where available | Small, non-sensitive preference |
| Selection mode | `storage.sync` (local fallback) | Yes | |
| Same-language toggle | `storage.sync` (local fallback) | Yes | |
| Excluded sites | `storage.local` | No | Browsing-adjacent; stays on device |
| `welcomeSeen` | `storage.local` | No | First-run flag |
| Translation cache | Memory only | No | LRU, ~50 entries, ~10 min TTL |
| Selected text / history | Not stored | — | Explicit non-goal |

Settings are versioned. Unknown or invalid values fall back to defaults. A sync failure must not break the extension; fall back to local storage.

### 6.4 Manifest data collection declaration

Firefox requires a data collection declaration for new extensions. Because selected text is transmitted to Google, declare:

```json
"browser_specific_settings": {
  "gecko": {
    "id": "qriw-translate@qriw.local",
    "strict_min_version": "140.0",
    "data_collection_permissions": {
      "required": ["websiteContent"]
    }
  }
}
```

- `websiteContent` covers the selected text sent for translation.
- No `browsingActivity`, `searchTerms`, `personalCommunications`, or other categories are collected by the extension.
- The AMO listing and the in-extension privacy page must explain the Google data flow.
- The extension ID is a placeholder; it must be unique and stable before signing. Change it before the first AMO submission if needed.

### 6.5 Privacy policy (in-extension and repo)

The policy must state, in plain language:

- What Qriw does: translates selected/typed text on request.
- What is sent: the text, source language, and target language.
- Where it goes: Google's translation endpoint; Google's privacy policy applies.
- What is not collected: browsing history, URLs, page titles, identifiers, analytics, telemetry.
- What is stored: preferences and excluded sites locally/synced; no translation history; memory-only cache.
- How to disable: change the selection mode, exclude sites, or uninstall.
- Contact/issue link (placeholder until the repo has a remote).
- "Qriw Translate is not affiliated with Google."

### 6.6 Security and privacy implementation rules

- Use `textContent`/DOM APIs for all API and user text; never `innerHTML` with untrusted content.
- No `eval`, `new Function`, remote scripts, or remotely hosted code.
- No selected text in console logs, error messages, or analytics.
- External links use `rel="noopener noreferrer"`.
- Validate all runtime messages by shape and type.
- The translation endpoint URL is fixed; no user-supplied URLs.
- Content script UI lives in a Shadow DOM with `all: initial` to avoid page CSS leakage.
- The extension does not read page content except the current selection.

---

## 7. Translation provider

### 7.1 Provider interface

```ts
interface TranslationRequest {
  text: string;
  source: string; // "auto" or a Google language code
  target: string;
}

interface TranslationResult {
  translation: string;
  detectedSource: string;
  sourceRomanization?: string;
  targetRomanization?: string;
  dictionary?: DictionaryGroup[];
  definitions?: DefinitionGroup[];
  provider: "google-free";
}

interface TranslationProvider {
  translate(request: TranslationRequest, signal?: AbortSignal): Promise<TranslationResult>;
}
```

The Google free provider is the only v1 implementation. Future providers (Google Cloud, DeepL, Azure, LibreTranslate) implement the same interface and are selected in options later.

### 7.2 Google free endpoint

**Request:**

```
POST https://translate.googleapis.com/translate_a/single
Content-Type: application/x-www-form-urlencoded;charset=UTF-8

client=gtx
sl=auto|<source-code>
tl=<target-code>
dt=t
dt=bd
dt=md
dt=rm
q=<text>
```

- POST is used so long selections do not hit URL-length limits. GET works too; POST was verified.
- The endpoint returns `access-control-allow-origin: *`, but the request is made from the background script with host permission for reliability.
- No API key, billing account, or OAuth.
- This is an unofficial endpoint. It can be rate-limited, changed, or blocked without notice. The provider abstraction and clear error states are the mitigation.

**Observed response shape (must be parsed defensively):**

```jsonc
[
  [
    ["translated segment", "original segment", ...],
    [null, null, "target romanization", "source romanization"]
  ],
  [ /* dictionary groups */ ],
  "detected-source-code",
  ...
  [ /* definitions at index 12 when present */ ]
]
```

- Translation: concatenate string segments from `data[0]`.
- Detected source: `data[2]`.
- Romanization: the null-leading array in `data[0]`; index 2 is target, index 3 is source (empirical).
- Dictionary: `data[1]` when present; each group has a part of speech and alternatives.
- Definitions: `data[12]` when present.
- The shape is not a documented contract. If a section is missing or malformed, degrade gracefully to translation-only.
- Add parser fixtures for: phrase EN→AR, word EN→AR with dictionary/definitions, AR→EN with source romanization, no dictionary, empty segments, and malformed sections.

**Request policy:**

- Timeout: 15 s via `AbortController`.
- One automatic retry for transient network errors or 5xx, with a short backoff.
- No automatic retry for 429 or other 4xx; show a rate-limit/error message and a manual Retry button.
- Debounce: 120 ms for selection icon, 250 ms for auto mode, 400 ms for toolbar typing.
- Cancel stale requests when the selection/text/languages change; ignore responses from older request IDs.
- Memory LRU cache: ~50 entries, key `source|target|text`, ~10 min TTL. Never persist.

**Error mapping:**

| Condition | User-facing message |
|---|---|
| Offline / network failure | "Couldn't reach the translation service. Check your connection." |
| Timeout | "The translation took too long. Try again." |
| HTTP 429 | "Google is rate-limiting Qriw. Wait a moment and try again." |
| Unsupported language | "This language isn't supported by the current provider." |
| Empty/whitespace text | No request; hide the bubble/icon. |
| Text > 5,000 chars | "Selection is too long (max 5,000 characters)." |
| Malformed response | "The translation service returned an unexpected response." |
| Source == target | "This text is already in [language]." |

### 7.3 Language list

- Bundled JSON/TS list of Google Translate languages: code, English name, native name, RTL flag, script(s).
- Codes normalized to what the endpoint accepts (`zh-CN`, `zh-TW`, `pt`, `iw`/`he` mapping as needed).
- Options page: searchable list (English + native names).
- Bubble/popup: compact selector with the same list; source selector includes "Auto-detect."
- No runtime call to fetch supported languages; the bundled list is the source of truth for the UI.
- Unknown target codes are rejected before a request.

### 7.4 Rate-limit and provider-risk note

The Google free endpoint is not an official API. For personal use the risk is acceptable, but the README and privacy page must say:

- the endpoint may rate-limit or stop working;
- it is not covered by a Google SLA;
- a future provider switch is possible without changing the UI.

---

## 8. Architecture

### 8.1 Stack

| Concern | Choice |
|---|---|
| Framework | WXT (Vite-based) |
| Language | TypeScript, strict |
| UI | Vanilla DOM + Shadow DOM; no React/Preact in v1 |
| Package manager | pnpm |
| Node | 24.x (installed) |
| Unit tests | Vitest |
| Lint/format | ESLint + Prettier (lightweight config) |
| Git | Initialize repository; `.gitignore` for `.output`, `node_modules`, `.wxt` |
| License | MIT |

### 8.2 Entry points

```
entrypoints/
  background.ts          # context menu, translation requests, install/startup
  content.ts             # selection detection, icon, bubble, TTS, copy
  popup/
    index.html
    main.ts
    style.css
  options/
    index.html
    main.ts
    style.css
  privacy/
    index.html
lib/
  provider/
    google-free.ts
    parser.ts
    types.ts
  languages.ts
  settings.ts
  messaging.ts
  selection.ts
  geometry.ts
  script-detect.ts
  i18n.ts
  constants.ts
tests/
  parser.test.ts
  script-detect.test.ts
  settings.test.ts
  geometry.test.ts
  languages.test.ts
public/
  icon/16.png, 32.png, 48.png, 128.png
  icon/qriw.svg
_locales/
  en/messages.json
```

WXT may adjust exact paths; the structure above is the intent.

### 8.3 Responsibilities

**Background:**

- Create/ensure the context menu on install/startup.
- Handle `contextMenus.onClicked`, send the selection request to the correct tab/frame.
- Handle `TRANSLATE_REQUEST` messages from content/popup, call the provider, return a typed result/error.
- Maintain the in-memory LRU cache.
- Open the options page on first install.
- No DOM-dependent UI; no persistent selected text.

**Content script:**

- Load settings and excluded sites; listen for storage changes.
- Detect supported selections and apply the same-language heuristic.
- Render the icon/bubble in a Shadow DOM host.
- Handle icon click, bubble actions, TTS, copy, target/source override, swap, excluded-site action.
- Send translation requests to the background; cancel stale requests.
- Handle `TRANSLATE_SELECTION` messages from the context menu.
- Respond to `GET_SELECTION` for the toolbar popup (best-effort).

**Popup:**

- Read the current selection (best-effort across frames).
- Provide the textarea, language controls, translate/copy/listen/open actions.
- Use the same provider messages and error mapping.
- Do not change the primary language when the target is overridden.

**Options:**

- Read/write settings and excluded sites.
- Render the welcome banner on first run.
- Provide reset, privacy, and about information.
- Use the bundled language list.

**Privacy page:**

- Static, self-contained policy page linked from options.
- No remote assets or scripts.

### 8.4 Messaging

```ts
type Message =
  | { type: "TRANSLATE_REQUEST"; requestId: string; text: string; source: string; target: string }
  | { type: "TRANSLATE_SELECTION"; text: string }
  | { type: "GET_SELECTION" };

type TranslateResponse =
  | { ok: true; result: TranslationResult }
  | { ok: false; error: TranslationErrorCode; message: string };
```

- `requestId` lets the content script ignore stale responses.
- The background validates message shape and text length.
- The content script ignores messages that do not match its frame/selection state.

### 8.5 Shadow DOM UI

- Create the host on demand; append to `document.documentElement`.
- Host styles: `position: fixed; inset: 0; pointer-events: none; z-index: 2147483647;`.
- Icon/bubble children: `pointer-events: auto`.
- Use `attachShadow({ mode: "open" })` with a randomized host ID for testability and isolation.
- Inject a single `<style>` element with `:host { all: initial; }` and scoped selectors.
- No page fonts, colors, or inherited styles.
- Reuse one host per frame; remove it when the bubble closes if it is empty.

### 8.6 Manifest intent

WXT generates the final manifests. Intended values:

**Firefox (MV2):**

```jsonc
{
  "manifest_version": 2,
  "name": "Qriw Translate",
  "version": "0.1.0",
  "description": "Translate selected text on any page.",
  "permissions": ["storage", "contextMenus", "activeTab", "clipboardWrite"],
  "background": { "scripts": ["background.js"] },
  "content_scripts": [{
    "matches": ["<all_urls>"],
    "js": ["content.js"],
    "all_frames": true,
    "run_at": "document_idle"
  }],
  "browser_action": { "default_popup": "popup.html", "default_icon": { ... } },
  "options_ui": { "page": "options.html", "open_in_tab": true },
  "browser_specific_settings": {
    "gecko": {
      "id": "qriw-translate@qriw.local",
      "strict_min_version": "140.0",
      "data_collection_permissions": { "required": ["websiteContent"] }
    }
  },
  "icons": { ... }
}
```

**Chrome (MV3):**

- `background.service_worker`
- `action.default_popup`
- `host_permissions: ["https://translate.googleapis.com/*"]`
- `permissions: ["storage", "contextMenus", "activeTab", "scripting", "clipboardWrite"]`
- `content_scripts` with `<all_urls>` and `all_frames: true`
- No `browser_specific_settings` block.

**Host permissions:**

- `https://translate.googleapis.com/*` for the background fetch.
- Content script matches `<all_urls>` for selection support.
- No other host permissions.

**Explicitly not requested:** `tabs`, `webRequest`, `webNavigation`, `notifications`, `offscreen`, `unlimitedStorage`, `downloads`, `history`, `bookmarks`, `cookies`.

### 8.7 Build targets

- Firefox/Zen: WXT Firefox MV2 output; load `.output/firefox-mv2/manifest.json` via `about:debugging`.
- Chrome/Edge: WXT Chrome MV3 output; load `.output/chrome-mv3` unpacked.
- Both builds share all UI/provider code.
- WXT handles manifest differences (`browser_action` vs `action`, `background.scripts` vs `service_worker`, `host_permissions`).

### 8.8 Permissions justification

| Permission | Why |
|---|---|
| `storage` | Settings, excluded sites, welcome flag |
| `contextMenus` | Right-click translation |
| `activeTab` | Toolbar popup selection prefill on the active tab |
| `scripting` (MV3 only) | Cross-frame selection prefill fallback |
| `clipboardWrite` | Reliable copy buttons |
| `https://translate.googleapis.com/*` | Background translation request |
| Content scripts `<all_urls>` | Selection detection on normal pages and iframes |

---

## 9. Visual design

### 9.1 Brand

- Name: **Qriw Translate**.
- Original mark: a teal rounded square containing a white stylized "Q" whose tail becomes a small translation arrow. No Google logo, colors, or trade dress.
- Toolbar icon: 16/32/48/128 px PNGs generated from the SVG.
- Accent: teal. Light theme accent `#0f766e`; dark theme accent `#2dd4bf`.
- Disclaimer: "Qriw Translate is not affiliated with Google."

### 9.2 Bubble tokens

| Token | Light | Dark |
|---|---|---|
| Surface | `#ffffff` | `#111827` |
| Text | `#111827` | `#f9fafb` |
| Muted | `#6b7280` | `#9ca3af` |
| Border | `#e5e7eb` | `#374151` |
| Hover | `#f3f4f6` | `#1f2937` |
| Accent | `#0f766e` | `#2dd4bf` |
| Accent text | `#ffffff` | `#042f2e` |
| Error | `#b91c1c` | `#fca5a5` |

- Typography: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- Body 14 px / 1.45; translation 15 px / 1.5; meta 12 px.
- Border radius 12 px; icon 24 px circle; buttons 8 px radius.
- Shadow: `0 12px 32px rgba(0,0,0,.18), 0 2px 8px rgba(0,0,0,.08)`.
- Animation: 120 ms fade/scale; respect `prefers-reduced-motion`.
- Focus ring: 2 px accent outline with 2 px offset.
- Contrast: meet WCAG AA for text and controls.

### 9.3 Responsive/clamping

- Bubble width `min(360px, calc(100vw - 24px))`.
- Prefer below the selection; flip above if the bubble would overflow.
- Clamp horizontally to 8 px margins.
- Max height 70 vh; internal scroll.
- On very small iframes, the bubble may be clipped by the iframe; documented limitation.

### 9.4 Dark mode

- Follow `prefers-color-scheme` automatically.
- No manual theme setting in v1.
- The bubble surface is independent of the page; it does not try to match page colors.

---

## 10. Testing

### 10.1 Unit tests (Vitest)

- **Parser**: translation segments, detected language, dictionary groups, definitions, source/target romanization, missing sections, malformed JSON, HTML entities, empty segments.
- **Same-language heuristic**: page lang match/mismatch, base-code comparison, script mismatch, toggle on, missing lang, unknown target.
- **Script detection**: Latin/Arabic/Cyrillic/Hebrew/Han/Japanese/Korean/Devanagari/Thai samples.
- **Geometry**: icon/bubble placement near each viewport edge; flip/clamp math.
- **Settings**: defaults, validation, sync fallback, excluded-site list, reset.
- **Languages**: unique codes, native names, RTL flags, search filtering.
- **Error mapping**: 429, timeout, offline, unsupported, too long, parse error.

### 10.2 Manual matrix (Firefox 161 + Zen 1.24.3b)

- Icon mode, auto mode, off mode.
- Same-language toggle on/off; page `lang` present/missing; mixed-script selection.
- Normal page text, links, contenteditable, iframe, keyboard selection.
- Single word (dictionary/definitions), phrase, long text, RTL source, RTL target, non-Latin script.
- Bubble: loading, success, error, retry, copy, TTS, swap, source override, target override, close on outside click/Escape/scroll/resize.
- Context menu in top frame and iframe.
- Toolbar popup: empty, typed text, prefilled selection, iframe selection, restricted page.
- Options: primary language search, mode, toggle, excluded sites add/remove, reset, first-run banner.
- Dark mode, reduced motion, 200% zoom, narrow window.
- Excluded site: automatic icon hidden; toolbar/context menu still work.
- Restricted pages: no icon, no errors, context menu fails gracefully.
- Network offline, 429 simulation, timeout simulation.
- No selected text in console logs; no persistent history.

### 10.3 Build checks

- `pnpm typecheck`
- `pnpm test`
- `pnpm build:firefox`
- `pnpm build:chrome`
- `web-ext lint` on the Firefox output (expect only intentional warnings, if any)
- Load both builds manually; smoke-test the core flow.

---

## 11. Build, install, and signing

### 11.1 Commands (intended)

```bash
pnpm install
pnpm dev:firefox      # WXT dev; Firefox MV2
pnpm dev:chrome       # WXT dev; Chrome MV3
pnpm build:firefox    # .output/firefox-mv2
pnpm build:chrome     # .output/chrome-mv3
pnpm zip:firefox      # .output/*.zip
pnpm test
pnpm typecheck
```

Exact WXT script names may differ; the README will document the final commands.

### 11.2 Temporary loading

**Firefox/Zen:**

1. Open `about:debugging#/runtime/this-firefox`.
2. "Load Temporary Add-on…"
3. Select `.output/firefox-mv2/manifest.json`.
4. Temporary add-ons disappear on browser restart.

**Chrome/Edge:**

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. "Load unpacked" → `.output/chrome-mv3`.

### 11.3 AMO unlisted signing (later)

- Create an AMO account and API credentials.
- Use environment variables, never commit secrets:
  - `AMO_API_KEY`
  - `AMO_API_SECRET`
- Sign with `web-ext sign` or upload the ZIP in the AMO Developer Hub.
- Install the signed XPI in Firefox/Zen.
- Document the exact command and the artifact path in the README.
- The extension ID must be unique and stable before signing.

### 11.4 Updates

- Personal build: manual re-sign/reinstall for new versions.
- No self-hosted update manifest in v1.
- If the extension is later published, add an update URL and release process.

---

## 12. Project scaffolding

- `git init` and an initial commit after the spec is approved.
- `README.md`: features, screenshots placeholders, development, build, temporary loading, signing, privacy summary, limitations, disclaimer.
- `PRIVACY.md`: the policy from §6.5.
- `LICENSE`: MIT.
- `.gitignore`: `node_modules`, `.output`, `.wxt`, `dist`, OS/editor files.
- `package.json`: pnpm scripts, WXT, TypeScript, Vitest, ESLint, Prettier.
- `wxt.config.ts`: manifest generation, permissions, browser-specific settings.
- `tsconfig.json`: strict mode.
- `vitest.config.ts`.
- `_locales/en/messages.json`: all UI strings.
- `public/icon/*`: original Qriw icon set.
- No CI in v1; local scripts only.

---

## 13. Acceptance criteria

A v1 build is accepted when:

1. Selecting a word/phrase on a normal page shows the Qriw icon within ~150 ms; clicking it shows the bubble and the translation to the primary language.
2. The three selection modes work, and the same-language toggle behaves as specified.
3. The bubble shows source text, detected language, translation, romanization when available, compact dictionary/definitions for single words, TTS, copy, open-in-Google-Translate, target override, and swap.
4. Right-click translation works in the top frame and in iframes.
5. The toolbar popup translates typed text and prefills the current selection when available.
6. The options page persists primary language, mode, toggle, and excluded sites; the first-run banner appears once.
7. Excluded sites suppress automatic icon/popup but not manual translation.
8. No selected text is sent before an explicit translation action; no history is stored; no selected text appears in logs.
9. The bubble closes on outside click, Escape, scroll, resize, and selection collapse; internal bubble scrolling still works.
10. Dark mode, RTL text, keyboard selection, iframe selection, 5,000-char limit, offline error, and 429 error are handled gracefully.
11. The Firefox MV2 build loads in Firefox 161 and Zen 1.24.3b; the Chrome MV3 build loads unpacked; `web-ext lint` is clean or only has documented warnings.
12. README, PRIVACY.md, MIT license, and the in-extension privacy page are present.

---

## 14. Risks and limitations

| Risk | Mitigation |
|---|---|
| Google free endpoint is unofficial and may rate-limit/change/block | Provider abstraction; clear errors; manual retry; cache; document the risk |
| Same-language heuristic is imperfect | Toggle; API fallback message; document mixed-language limitation |
| Iframe bubble can be clipped by a small iframe | Document; acceptable for v1 |
| TTS voices may be missing on Linux | Hide listen buttons when no voice; no extra service |
| Broad host permissions and remote API may draw AMO review scrutiny | Minimal permissions, data declaration, privacy policy, no analytics |
| MV2 is legacy | Mozilla still supports it; WXT can switch to MV3 later |
| Chrome build is untested at scale | Smoke test only; not published in v1 |
| Google endpoint ToS/privacy | Disclose clearly; personal use; not affiliated with Google |

---

## 15. Future work

- Full-page translation (likely unnecessary; Firefox/Zen native).
- Text inputs/textareas.
- PDF support.
- Official provider keys: Google Cloud Translation, DeepL, Azure, LibreTranslate.
- Local/offline provider.
- Translation history or favorites (opt-in, local-only).
- Global keyboard shortcut for translating the current selection.
- Additional UI locales.
- Per-language defaults and per-site target overrides.
- Inline replacement or side-by-side bilingual mode.
- Mobile Firefox.
- Public AMO/Chrome listings and automated releases.

---

## 16. References

Verified during design on 2026-12-02:

- Google Translate extension listing and behavior:
  - Chrome Web Store: `https://chromewebstore.google.com/detail/google-translate/aapbdbdomjkkjkaonfhkkikfgjllcleb`
  - Unpacked v2.0.18 inspected locally: options are primary language, selection behavior (icon/immediate/off), same-language icon toggle; manifest uses MV3, `activeTab`, `contextMenus`, `storage`, `offscreen`, `scripting`, `all_frames: true`.
- Firefox MV3 host permissions granted at install since Firefox 127:
  - `https://extensionworkshop.com/documentation/develop/manifest-v3-migration-guide/`
- Firefox MV2 support:
  - Mozilla Add-ons blog, March 2024: `https://blog.mozilla.org/addons/2024/03/13/manifest-v3-manifest-v2-march-2024-update/`
- Data collection permissions required for new AMO submissions since 2025-11-03:
  - `https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings`
  - Mozilla Add-ons blog, October 2025.
- WXT framework:
  - `https://wxt.dev/`
- Zen browser extension compatibility:
  - Zen is Firefox-based and supports Firefox add-ons/AMO; Chrome Web Store extensions are not supported.
- Google free endpoint:
  - Live POST/GET tests against `https://translate.googleapis.com/translate_a/single` (translation, detected language, dictionary, definitions, source/target romanization; CORS `*`).
- Google Cloud Translation pricing (for future official provider):
  - 500K characters/month free; billing account required.

---

## 17. Review checklist

Please confirm or correct these decisions before implementation:

- [ ] Three selection modes, default icon.
- [ ] Same-language check is local (no network pre-check) with the Google-style toggle.
- [ ] Compact rich bubble; read-only source; temporary target override; swap; set-default only in options.
- [ ] Support page text, iframes, keyboard selections; not inputs/textareas or PDFs.
- [ ] Per-site disable + first-run welcome; no history; automatic dark mode.
- [ ] Qriw teal neutral card; original icon; not a Google clone.
- [ ] Google free endpoint behind a provider interface; 5,000-char cap; memory-only cache.
- [ ] WXT + TypeScript + vanilla UI; Firefox MV2 + Chrome MV3; pnpm.
- [ ] Minimal permissions; `websiteContent` data declaration; privacy policy.
- [ ] Unit tests + manual Firefox/Zen matrix; git + README + PRIVACY.md + MIT.
- [ ] Signing documented; temporary loading until AMO credentials are available.
- [ ] Out-of-scope list and acceptance criteria are correct.

---

**Next step:** After review, scaffold the repo and implement the extension in the order: provider/parser + tests → settings/storage → content selection/UI → background/messaging → popup/options/privacy → icon/branding → build/sign docs → manual test pass.
