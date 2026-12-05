# Qriw Translate

Qriw Translate is a Firefox/Zen extension that translates selected text in an in-page bubble. Clicking the Qriw icon sends only the selected text and language pair to the fixed Google Translate endpoint, then shows the translation, the detected source language, or a clear error with a Retry action. Successful results are cached in memory only; no selected text or translation history is persisted.

## Requirements

- Node.js 24
- pnpm 10

## Development

```sh
pnpm install
```

`pnpm install` also runs `wxt prepare`, which generates the WXT types used by TypeScript and the editor.

| Command                  | What it does                                               |
| ------------------------ | ---------------------------------------------------------- |
| `pnpm dev`               | Run the Chrome development build with hot reload           |
| `pnpm dev:firefox`       | Run the Firefox development build with hot reload          |
| `pnpm typecheck`         | Type-check with strict TypeScript                          |
| `pnpm test`              | Run the Vitest suite once                                  |
| `pnpm test:watch`        | Run Vitest in watch mode                                   |
| `pnpm lint`              | Run ESLint                                                 |
| `pnpm format:check`      | Check formatting with Prettier                             |
| `pnpm check`             | Typecheck, test, lint, and check formatting                |
| `pnpm build:firefox`     | Build the Firefox MV2 extension into `.output/firefox-mv2` |
| `pnpm package:firefox`   | Build Firefox MV2 and create `.output/qriw-firefox.xpi`    |
| `pnpm build:chrome`      | Build the Chrome MV3 extension into `.output/chrome-mv3`   |
| `pnpm build`             | Build both browser targets                                 |
| `pnpm audit:permissions` | Audit both built manifests for the expected permission set |
| `pnpm zip:firefox`       | Package the Firefox MV2 build with sources                 |
| `pnpm zip:chrome`        | Package the Chrome MV3 build                               |

Firefox MV2 is the primary target. The Chrome MV3 build shares the same source and is a smoke-tested compatibility target; it is not published in v1.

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

The toolbar popup translates typed text, and the right-click menu translates the current selection. The options page controls the primary language, selection mode, same-language behavior, and excluded sites. Its about section links to the bundled privacy page.

## Signing for AMO

AMO unlisted signing is documented here but deferred until the maintainer has an AMO account and API credentials. Temporary loading through `about:debugging` remains the development path. There is no self-hosted update manifest in v1.

### Choose a permanent extension ID first

The Firefox manifest currently uses the placeholder ID `qriw-translate@qriw.dev` in `wxt.config.ts`. AMO checks the ID when an add-on is first signed, so replace it with a unique, stable ID you control before the first submission, for example `qriw-translate@your-domain.example`. Use an email-like string or a GUID.

Keep the same ID for every later release. Changing it makes AMO treat the upload as a different add-on, so existing users do not receive updates.

### Build and lint

```sh
pnpm build:firefox
npx web-ext lint --source-dir .output/firefox-mv2
```

Fix any errors. Document any remaining warnings before submitting. The current `web-ext lint` reports `KEY_FIREFOX_ANDROID_UNSUPPORTED_BY_MIN_VERSION` because the Firefox data-collection declaration requires Firefox for Android 142 while the desktop minimum is 140. Mobile Firefox is out of scope for v1, so this is an accepted warning.

### Sign with the AMO API

Create an AMO developer account, then generate API keys from the AMO Developer Hub. Keep the credentials out of the repository.

```sh
npx web-ext sign \
  --source-dir .output/firefox-mv2 \
  --artifacts-dir .output \
  --channel unlisted \
  --api-key "$WEB_EXT_API_KEY" \
  --api-secret "$WEB_EXT_API_SECRET"
```

The signed `.xpi` is written to `.output`. Use `--channel listed` only when the add-on is ready for a public AMO listing; v1 is unlisted.

### Sign by uploading to AMO

As an alternative, build the archive and upload it in the AMO Developer Hub:

```sh
pnpm package:firefox
```

Choose **Submit a New Add-on**, select the unlisted/self-distribution option, and upload `.output/qriw-firefox.xpi`. If AMO asks for source code, run `pnpm zip:firefox` and provide the generated sources archive.

## Permissions and data collection

The Firefox manifest declares `websiteContent` under `browser_specific_settings.gecko.data_collection_permissions.required` because selected or typed text is transmitted to the translation provider. No other data-collection categories are declared.

| Permission                       | Why Qriw needs it                                                                                                                                    |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `storage`                        | Save preferences, excluded sites, and the welcome-dismissed flag.                                                                                    |
| `contextMenus`                   | Add the right-click translation item.                                                                                                                |
| `activeTab`                      | Give Qriw temporary access to the active tab when you invoke it.                                                                                     |
| `clipboardWrite`                 | Copy the source text or translation when you press a copy button.                                                                                    |
| Translation endpoint host access | Send requests only to `https://translate.googleapis.com/*`.                                                                                          |
| `scripting` (Chrome build only)  | Read the current selection from frames when prefilling the toolbar popup.                                                                            |
| Content script on all sites      | Show the icon and bubble on pages. The selection is read locally to decide whether to show the icon and is sent only when you ask for a translation. |

Qriw does not request `tabs`, `webRequest`, `webNavigation`, `notifications`, `offscreen`, `unlimitedStorage`, `downloads`, `history`, `bookmarks`, or `cookies`. After `pnpm build`, run `pnpm audit:permissions` to check both built manifests for the expected permission set (including optional permissions), the translation host, the Firefox `websiteContent` declaration, any other declared data categories, and any forbidden permission. You can also inspect `.output/firefox-mv2/manifest.json` directly.

## Privacy

Qriw sends only the text you ask to translate, the source language, and the target language to `https://translate.googleapis.com/translate_a/single`. It does not send the page URL, page title, browsing history, or a user identifier. Text is sent when you click the icon, when automatic translation is enabled and a supported selection settles, when you use the right-click menu, or when you translate in the toolbar popup, including the one-time prefill of the current selection.

The bubble and toolbar popup also show an **Open in Google Translate** link. Qriw does not open it automatically. Clicking it opens a new tab at `https://translate.google.com/` with the source text, source language, and target language in the URL. That URL may be saved in browser history, and Google handles the request under its own privacy policy.

Successful translations are kept in a memory-only LRU cache (about 50 entries for about 10 minutes) in the background context. Qriw itself writes no selected text or translation to extension storage, the browser history, analytics, or logs, and the cache disappears when the background context stops. Preferences are stored in browser storage: primary language, selection mode, and the same-language toggle use sync storage with a local fallback; excluded sites and the welcome flag stay local.

Google's endpoint is unofficial and may rate-limit, change, or block requests; Qriw surfaces those failures instead of hiding them. Qriw Translate is not affiliated with, endorsed by, or sponsored by Google. See [PRIVACY.md](./PRIVACY.md) and the privacy page linked from options for the full data flow.

## License

MIT. See [LICENSE](./LICENSE).
