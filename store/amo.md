# Firefox Add-ons (AMO) listing

Submit Qriw Translate as a **listed** add-on for Firefox Desktop. The public version is `1.0.0`.

## Release fields

| Field            | Value                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------- |
| Add-on name      | Qriw Translate                                                                              |
| Add-on ID        | `{07e5b2ff-40d0-4759-a7d9-08e01d022fd7}`                                                    |
| Version          | `1.0.0`                                                                                     |
| License          | MIT                                                                                         |
| Categories       | Language Support (primary), Search Tools (secondary)                                        |
| Platform         | Firefox Desktop                                                                             |
| Homepage         | https://github.com/oxcodexo/qriw-translate                                                  |
| Support website  | https://github.com/oxcodexo/qriw-translate/issues                                           |
| Support email    | Enter the maintainer's public support address in the AMO dashboard.                         |
| Privacy policy   | https://github.com/oxcodexo/qriw-translate/blob/main/PRIVACY.md                             |
| Data collection  | `websiteContent` only                                                                       |
| Experimental     | No                                                                                          |
| Requires payment | No                                                                                          |
| Source archive   | Required because the production build is minified. See [reviewer notes](reviewer-notes.md). |

Do not commit a personal support address to the repository. The dashboard field is the public
contact for the listing.

## Summary (247 characters)

```text
Translate selected text in a bubble without leaving the page. Qriw detects the language, supports source and target overrides, a toolbar popup, and a right-click menu. Only the text you choose is sent to Google's translation endpoint when you ask.
```

## Description

Paste this into the AMO description field. AMO renders basic Markdown formatting.

```text
Qriw Translate keeps you in the page while you read. Select a word, phrase, or paragraph, click the small Qriw icon, and read the translation in a compact bubble beside your selection.

What you can do
- Translate selected text without opening a new tab.
- Detect the source language automatically, with 133 languages in the built-in catalog.
- Override the source or target language for the current bubble.
- Swap the translation direction and translate the result back.
- Translate typed or pasted text from the toolbar popup.
- Translate the current selection from the right-click menu.
- Copy the source or translation, listen with the browser's speech synthesis, and open the result in Google Translate when you choose.
- Follow system dark mode and render RTL text.
- Work with keyboard selections, iframes, and contenteditable regions.
- Exclude noisy sites while keeping manual translation available.

What leaves your browser
Qriw sends only the text you choose to translate, the source language, and the target language to the fixed Google translation endpoint, and only when you request a translation. It sends nothing on page load, on hover, or just to decide whether to show the icon. Qriw keeps no translation history, analytics, telemetry, or remote configuration. Preferences and excluded sites are stored in browser storage. Successful translations are cached in memory only.

The translation endpoint is unofficial, is not a documented or supported Google API, and may rate-limit or stop working. Qriw is not affiliated with, endorsed by, or sponsored by Google. Google Translate is a trademark of Google LLC.

Permissions
Qriw uses storage for preferences, the context menu for right-click translation, activeTab for the toolbar popup, clipboard write for copy buttons, and access to translate.googleapis.com only to translate. The content script runs on pages to show the icon and bubble; it reads the selection locally and sends text only when you ask for a translation.

Privacy
Privacy policy: https://github.com/oxcodexo/qriw-translate/blob/main/PRIVACY.md
Support: https://github.com/oxcodexo/qriw-translate/issues
```

## Screenshots

Upload the five `1280x800` PNGs in this order:

1. `assets/screenshot-01-translation-bubble.png`
2. `assets/screenshot-02-language-picker.png`
3. `assets/screenshot-03-toolbar-popup.png`
4. `assets/screenshot-04-options.png`
5. `assets/screenshot-05-rtl-dark-mode.png`

## Notes for reviewers

Use the shared [reviewer notes](reviewer-notes.md). The short version:

- No account or test credentials are required.
- Open a public page with French text, select a sentence, and click the Qriw icon. The bubble should
  show an English translation.
- Right-click a selection to test the context menu. Open the toolbar popup to test typed
  translation.
- The only network endpoint is `https://translate.googleapis.com/translate_a/single`. It is an
  unofficial Google endpoint, not a supported API. No remote code is loaded.
- The source archive contains the TypeScript source, lockfile, build configuration, and reproducible
  build instructions.

## AMO checklist

- [ ] Upload `.output/qriw-firefox.xpi`.
- [ ] Choose **Listed** and **Firefox Desktop**.
- [ ] Upload the source archive produced by `pnpm zip:firefox`.
- [ ] Confirm the add-on ID and version in the upload summary.
- [ ] Paste the summary and description from this document.
- [ ] Set the license to MIT and add the privacy-policy and support URLs.
- [ ] Select Language Support and Search Tools.
- [ ] Leave experimental and payment options off.
- [ ] Paste the reviewer notes and test steps.
- [ ] Submit for review and monitor the developer contact address.
