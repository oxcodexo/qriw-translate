# Qriw Translate

Qriw Translate is a Firefox/Zen extension that translates selected text in an in-page bubble. Clicking the Qriw icon sends only the selected text and language pair to the fixed Google Translate endpoint, then shows the translation, the detected source language, or a clear error with a Retry action. Successful results are cached in memory only; no selected text or translation history is persisted.

## Requirements

- Node.js 24
- pnpm 10

## Setup

```sh
pnpm install
```

`pnpm install` also runs `wxt prepare`, which generates the WXT types used by TypeScript and the editor.

## Commands

| Command                | What it does                                               |
| ---------------------- | ---------------------------------------------------------- |
| `pnpm dev`             | Run the Chrome development build with hot reload           |
| `pnpm dev:firefox`     | Run the Firefox development build with hot reload          |
| `pnpm typecheck`       | Type-check with strict TypeScript                          |
| `pnpm test`            | Run the Vitest suite once                                  |
| `pnpm test:watch`      | Run Vitest in watch mode                                   |
| `pnpm lint`            | Run ESLint                                                 |
| `pnpm format:check`    | Check formatting with Prettier                             |
| `pnpm check`           | Typecheck, test, lint, and check formatting                |
| `pnpm build:firefox`   | Build the Firefox MV2 extension into `.output/firefox-mv2` |
| `pnpm package:firefox` | Build Firefox MV2 and create `.output/qriw-firefox.xpi`    |
| `pnpm build:chrome`    | Build the Chrome MV3 extension into `.output/chrome-mv3`   |
| `pnpm build`           | Build both browser targets                                 |
| `pnpm zip:firefox`     | Package the Firefox MV2 build with sources                 |
| `pnpm zip:chrome`      | Package the Chrome MV3 build                               |

## Load a temporary build

### Firefox and Zen

1. Run `pnpm build:firefox`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Choose **Load Temporary Add-on…**.
4. Select `.output/firefox-mv2/manifest.json`.

Temporary add-ons are removed when the browser restarts; repeat these steps after a restart.

#### Flatpak Firefox or Zen

A Flatpak browser cannot read the rest of the build directory when you select `manifest.json`; the content script then fails with `Unable to load script` and no icon appears. Load a packaged archive instead:

```sh
pnpm package:firefox
```

In step 4, select `.output/qriw-firefox.xpi` instead. The archive contains the manifest, icons, and content script, so the sandbox does not need access to the rest of the repository. If the file picker does not show the hidden `.output` folder, press `Ctrl+L` and paste the path. Alternatively, grant the Flatpak app read-only access to the repository with Flatseal and load `manifest.json` as usual.

### Chrome

1. Run `pnpm build:chrome`.
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. Choose **Load unpacked** and select `.output/chrome-mv3`.

## Use it

Select text on a normal page with the mouse or keyboard. After the selection settles, a 24 px Qriw icon appears near the selection end. Click it to open the bubble and translate the selection. The bubble shows **Translating…** while the request runs, then the translation and detected source language. If a provider request fails, the bubble shows the mapped message and a **Retry** button. Deterministic rejections such as same-language text or an over-limit selection show the message without a pointless retry.

Requests time out after 15 seconds. Transient network failures and 5xx responses get one automatic retry with a short backoff; rate limits and other 4xx responses do not. Selections over 5,000 characters are rejected with a limit message and are never sent to the provider.

The bubble closes on outside click, Escape, page scroll, window resize, selection collapse, or the close button. Scrolling inside the bubble does not close it. Selections in inputs, textareas, PDFs, and restricted pages are ignored. Contenteditable regions and iframes work.

## Privacy

Qriw sends only the selected text, source language, and target language to `https://translate.googleapis.com/translate_a/single`, and only after you click the Qriw icon. It does not send the page URL, page title, browsing history, or a user identifier. The manifest requests host access only for that endpoint, and the endpoint is fixed rather than user-configurable.

Successful translations are kept in a memory-only LRU cache (about 50 entries for about 10 minutes) in the background context. Nothing is written to extension storage, the browser history, analytics, or logs, and the cache disappears when the background context stops. Google's endpoint is unofficial and may rate-limit, change, or block requests; Qriw surfaces those failures instead of hiding them.
