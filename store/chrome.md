# Chrome Web Store listing

Submit Qriw Translate `1.0.0` as a public Chrome Web Store item. The package is the MV3 build from
`pnpm build:chrome` / `pnpm zip:chrome`.

## Release fields

| Field            | Value                                                           |
| ---------------- | --------------------------------------------------------------- |
| Name             | Qriw Translate                                                  |
| Version          | `1.0.0`                                                         |
| Category         | Tools                                                           |
| Language         | English                                                         |
| Homepage         | https://github.com/oxcodexo/qriw-translate                      |
| Support URL      | https://github.com/oxcodexo/qriw-translate/issues               |
| Privacy policy   | https://github.com/oxcodexo/qriw-translate/blob/main/PRIVACY.md |
| Distribution     | Public, all regions                                             |
| Remote code      | No                                                              |
| Translation host | `https://translate.googleapis.com/*`                            |

## Short description

The manifest description is also the store short description. It is 70 characters.

```text
Translate selected text in an in-page bubble without leaving the page.
```

## Long description

Paste this as plain text. The Chrome Web Store does not render Markdown formatting.

```text
Qriw Translate shows a translation bubble on the page you are reading. Select text, click the Qriw icon, and read the result without opening a new tab. It also translates typed text from the toolbar popup and the current selection from the right-click menu.

Features
- Translate selected text in an in-page bubble.
- Automatic language detection with 133 languages in the built-in catalog.
- Source and target language overrides for the current bubble.
- Swap the translation direction.
- Toolbar popup for typed or pasted text.
- Right-click menu translation, including selections in iframes.
- Copy the source or translation, listen with the browser's speech synthesis, and open the result in Google Translate when you choose.
- Dark mode, RTL text, keyboard selections, iframes, and contenteditable regions.
- Per-site exclusions with manual translation still available.

Privacy
Qriw sends only the text you choose, the source language, and the target language to the fixed Google translation endpoint when you request a translation. It does not send the page URL, title, browsing history, account details, or a user identifier. It keeps no history, analytics, telemetry, or remote configuration. Successful translations are cached in memory only.

The endpoint is unofficial and may rate-limit, change, or stop working. Qriw is not affiliated with, endorsed by, or sponsored by Google. Google Translate is a trademark of Google LLC.

Privacy policy: https://github.com/oxcodexo/qriw-translate/blob/main/PRIVACY.md
Support: https://github.com/oxcodexo/qriw-translate/issues
```

## Single purpose

```text
Translate text the user selects or types into an in-page bubble on the current page.
```

## Graphics

- Store icon: `public/icon/128.png`
- Screenshots, in order:
  1. `store/assets/screenshot-01-translation-bubble.png`
  2. `store/assets/screenshot-02-language-picker.png`
  3. `store/assets/screenshot-03-toolbar-popup.png`
  4. `store/assets/screenshot-04-options.png`
  5. `store/assets/screenshot-05-rtl-dark-mode.png`
- Small promotional tile: `store/assets/chrome-promo-tile-440x280.png`
- Marquee image: not required for the first submission.

All screenshots are `1280x800` PNGs. The promotional tile is a `440x280` PNG.

## Privacy practices

### Single purpose

Translate text the user selects or types into an in-page bubble on the current page. Qriw does not
provide page translation, document translation, image translation, summaries, or unrelated browsing
features.

### Remote code

**No.** All JavaScript is bundled in the extension package. Qriw fetches translation data from the
fixed endpoint, not executable code. It does not use `eval`, `new Function`, remote script tags, or
a remote configuration service.

### Data usage

| Category                            | Used | Notes                                                                                                                      |
| ----------------------------------- | ---- | -------------------------------------------------------------------------------------------------------------------------- |
| Website content                     | Yes  | The text the user selects or types, plus the source and target language, is sent to the translation endpoint to translate. |
| Web history                         | No   | The page URL, title, and browsing history are not read or transmitted.                                                     |
| User activity                       | No   | No clicks, keystrokes, mouse movement, or browsing activity are collected.                                                 |
| Personally identifiable information | No   | No account, name, email address, or user identifier is collected by the extension.                                         |
| Authentication information          | No   | No passwords, credentials, or cookies are read or transmitted.                                                             |
| Personal communications             | No   | The extension does not read email, chat, or messaging data on its own; only user-selected text is translated.              |
| Health information                  | No   | Not collected.                                                                                                             |
| Financial and payment information   | No   | Not collected.                                                                                                             |
| Location                            | No   | Not collected.                                                                                                             |

Requests use `credentials: 'omit'` and `referrerPolicy: 'no-referrer'`. The extension's own
requests contact only `https://translate.googleapis.com`. The optional **Open in Google Translate**
link opens `https://translate.google.com/` in a new tab only when the user clicks it.

### Limited Use

```text
The use of information received from Google APIs will adhere to the Chrome Web Store User Data Policy, including the Limited Use requirements.
```

### Permission justifications

| Permission or host permission                        | Justification                                                                                                                                                                                                                                                                                |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `storage`                                            | Saves the primary language, selection mode, same-language toggle, excluded sites, and welcome-dismissed flag. Preferences use sync storage with a local fallback; excluded sites stay local. Selected text and translations are never written to storage.                                    |
| `contextMenus`                                       | Adds the selection-only "Translate selection with Qriw" item in `src/context-menu/background.ts`. It reads the selection only when the user activates the item.                                                                                                                              |
| `activeTab`                                          | Gives the toolbar popup temporary access to the active tab after the user opens the popup, so it can read the current selection and prefill the textarea. It does not grant access to other tabs or before the user acts.                                                                    |
| `clipboardWrite`                                     | Copies the source text or translation only when the user clicks a Copy button in `src/content/clipboard.ts`. It does not read the clipboard.                                                                                                                                                 |
| `scripting`                                          | Reads the current selection from frames when the Chrome popup opens (`src/popup/prefill.ts`). It runs only on the active tab after the user opens the popup, uses a bundled function, and injects no remote code.                                                                            |
| Host permission `https://translate.googleapis.com/*` | Sends the selected or typed text, source language, and target language to the fixed translation endpoint in `src/translation/google-provider.ts`. No other host is contacted.                                                                                                                |
| Content script on all sites (`<all_urls>`)           | Shows the Qriw icon and translation bubble on the page the user is reading (`entrypoints/content.ts`). The script reads the selection locally to decide whether to show the icon; it sends text only after the user requests a translation. It runs in all frames so iframe selections work. |

Qriw does not request `tabs`, `webRequest`, `webNavigation`, `notifications`, `offscreen`,
`unlimitedStorage`, `downloads`, `history`, `bookmarks`, or `cookies`.

## Reviewer test instructions

Use the shared [reviewer notes](reviewer-notes.md). No account or test credentials are required.

1. Open a public page with French text.
2. Select a sentence and click the Qriw icon.
3. Confirm the bubble shows the translation and detected source language.
4. Open the toolbar popup and translate typed text.
5. Right-click a selection and choose **Translate selection with Qriw**.
6. Open the options page and confirm the primary-language list and excluded-site controls.

The translation endpoint is `https://translate.googleapis.com/translate_a/single`. If the endpoint is
unavailable or rate-limits the request, the extension shows its normal error state with a Retry
action.

## Chrome Web Store checklist

- [ ] Register the developer account, pay the one-time fee, and enable 2FA.
- [ ] Set the publisher name and public contact email.
- [ ] Complete the trader/non-trader declaration.
- [ ] Upload `.output/qriw-translate-1.0.0-chrome.zip` with `manifest.json` at the archive root.
- [ ] Paste the name, short description, and long description.
- [ ] Select the Tools category and English.
- [ ] Upload the 128x128 icon, five screenshots, and the 440x280 promotional tile.
- [ ] Add the homepage, support URL, and privacy-policy URL.
- [ ] In Privacy practices, enter the single-purpose statement.
- [ ] Answer **No** to remote code.
- [ ] Select website content only and mark every other data category as not used.
- [ ] Paste the Limited Use statement and certify the Limited Use requirements.
- [ ] Paste each permission justification.
- [ ] Paste the reviewer test instructions.
- [ ] Submit for review and monitor the developer contact address.
