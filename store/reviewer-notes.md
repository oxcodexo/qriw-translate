# Reviewer notes

Shared notes for the AMO and Chrome Web Store reviews of Qriw Translate `1.0.0`.

## Test account

No account, license key, or test credentials are required. Every feature works without signing in.

## Packages

| Store   | File                                       | Notes                                      |
| ------- | ------------------------------------------ | ------------------------------------------ |
| Firefox | `.output/qriw-firefox.xpi`                 | MV2 build for Firefox Desktop              |
| Chrome  | `.output/qriw-translate-1.0.0-chrome.zip`  | MV3 build with `manifest.json` at the root |
| Source  | `.output/qriw-translate-1.0.0-sources.zip` | Required for the minified Firefox build    |

The Firefox add-on ID is `{07e5b2ff-40d0-4759-a7d9-08e01d022fd7}`. The version is `1.0.0`.

## Test steps

1. Install the package and open a public page with French text, such as a French Wikipedia article.
2. Select a sentence, wait for the small Qriw icon, and click it.
3. Confirm the bubble shows the source text, the detected language, and an English translation.
4. Open the target-language picker and choose another language. Confirm the bubble updates.
5. Open the toolbar popup and translate typed text, for example `The first train leaves at seven.`
6. Right-click a selection and choose **Translate selection with Qriw**.
7. Open the options page. Confirm the primary-language list, selection mode, same-language toggle,
   and excluded-sites controls.
8. Optional: enable system dark mode and translate Arabic text to check RTL rendering.

The extension's UI language is English in this release.

## Network and data flow

- The only network endpoint is `https://translate.googleapis.com/translate_a/single`.
- Requests are `POST` with the selected or typed text, source language, and target language.
- Requests use `credentials: 'omit'` and `referrerPolicy: 'no-referrer'`.
- The page URL, page title, browsing history, account details, and a user identifier are not sent.
- Text is sent only when the user clicks the icon, enables automatic translation and a supported
  selection settles, uses the right-click menu, or submits text in the toolbar popup (including the
  one-time prefill of the current selection).
- No request is made on page load, on hover, or just to decide whether to show the icon.
- Successful translations are cached in memory only. Qriw writes no translation history, analytics,
  or telemetry.
- Preferences and excluded sites use browser storage. Selected text and translations are not stored.

The endpoint is an unofficial Google endpoint, not a documented or supported Google API. It may
rate-limit, change, or stop working. Qriw is not affiliated with, endorsed by, or sponsored by
Google. Google Translate is a trademark of Google LLC. If the endpoint fails, the extension shows
its normal error state and a Retry action.

The bubble and popup also contain an **Open in Google Translate** link. Qriw never opens it
automatically. Clicking it opens a new tab at `https://translate.google.com/` with the source text
and language pair in the URL; that URL may be saved in browser history.

## Remote code

Qriw does not execute remote code. All JavaScript is bundled in the package. The extension fetches
translation data, not executable code. It does not use `eval`, `new Function`, remote script tags, or
a remote configuration service.

## Firefox data collection

The Firefox manifest declares `websiteContent` under
`browser_specific_settings.gecko.data_collection_permissions.required`. No other data-collection
categories are declared. This matches the selected or typed text that is transmitted to the
translation endpoint.

## Source archive and build

The Firefox production build is minified, so AMO requires the source archive. It contains the
TypeScript source, `pnpm-lock.yaml`, package metadata, build configuration, and these instructions.

Requirements: Node.js 24 and pnpm 10.33.0.

```sh
pnpm install --frozen-lockfile
pnpm build:firefox
pnpm package:firefox
```

`pnpm package:firefox` writes `.output/qriw-firefox.xpi`. The source archive itself is produced by:

```sh
pnpm zip:firefox
```

which writes `.output/qriw-translate-1.0.0-sources.zip`. The source archive is not included inside
the XPI.

## Known warning

`web-ext lint` reports `KEY_FIREFOX_ANDROID_UNSUPPORTED_BY_MIN_VERSION` because the Firefox
data-collection declaration requires Firefox for Android 142 while the desktop minimum is 140.
Firefox for Android is out of scope for this release; the add-on targets Firefox Desktop. The
warning is expected and does not affect the desktop package.

## Support

Report review questions or user issues at
https://github.com/oxcodexo/qriw-translate/issues. The public privacy policy is
https://github.com/oxcodexo/qriw-translate/blob/main/PRIVACY.md.
