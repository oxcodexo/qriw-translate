# Qriw Translate Privacy Policy

<!-- Keep this policy in sync with public/privacy.html. -->

**Last updated:** 6 December 2026

Qriw Translate is a browser extension that translates text you select or type. This policy explains
what leaves your browser, when it leaves, and what Qriw stores. The same policy is available inside
the extension on the privacy page linked from options.

## In short

- Qriw sends only the text you choose to translate, the source language, and the target language to
  the fixed Google Translate endpoint.
- Text is sent only when you ask for a translation or enable automatic translation in options.
- Qriw keeps no translation history, analytics, telemetry, or remote configuration. The translation
  cache lives in memory and disappears when the background context stops.
- The translation endpoint is unofficial and is not affiliated with Google. It may rate-limit,
  change, or block requests.

## What is sent

When Qriw translates, it sends a POST request to
`https://translate.googleapis.com/translate_a/single` containing:

- the selected or typed text, up to 5,000 characters;
- the source language, either `auto` or a language you chose;
- the target language.

Qriw does not send the page URL, page title, tab history, browsing activity, account details, or a
user identifier. The request still carries the standard network metadata that any HTTPS request
includes, such as your IP address and browser user agent. Qriw does not add an identifier to it.

The bubble and toolbar popup also show an **Open in Google Translate** link. Qriw does not open it
automatically. If you click it, your browser opens `https://translate.google.com/` in a new tab
with the source text, source language, and target language in the URL. That URL may be saved in
your browser history, and Google handles the request under its own privacy policy.

Selected text can contain personal or sensitive information. Only translate text you are
comfortable sending to Google.

## When text is sent

Qriw does not contact the translation service to decide whether to show the icon, on page load, or
on hover. A request is made only after one of these actions:

- you select text and click the Qriw icon;
- you choose **Immediately show popup** and a supported selection settles;
- you choose **Translate selection with Qriw** from the right-click menu;
- you type or paste text in the toolbar popup and it translates after the typing pause, on
  Ctrl/Cmd+Enter, or when you press Translate; or
- you open the toolbar popup while text is selected, which prefills and translates that selection
  once.

Excluded sites suppress automatic icons and popups, but the toolbar popup and right-click menu
still translate when you use them.

## What is stored

- **Preferences.** Your primary language, selection mode, and same-language toggle are stored in
  browser sync storage, with local storage as a fallback. Excluded sites and the welcome-dismissed
  flag are stored locally. If browser sync is enabled, preferences other than excluded sites may
  sync across your devices.
- **Translation cache.** Successful translations are kept in memory in the background context
  (about 50 entries for about 10 minutes). The cache is never written to disk or extension storage
  and disappears when the background context stops.
- **Nothing else.** Qriw stores no selected text, translation history, analytics, telemetry, or
  remote configuration.

Copy buttons write to the clipboard only when you click them. Text-to-speech uses the browser's
speech synthesis; Qriw itself makes no network request for it.

## The translation provider

Qriw uses the free Google Translate endpoint. It is unofficial, is not a documented or supported
API, and may rate-limit, change, or block requests at any time. Qriw shows the failure and lets you
retry when the service is unavailable. The provider is fixed in the extension; Qriw does not accept
a user-supplied endpoint.

Google handles requests under its own privacy policy. Qriw Translate is not affiliated with,
endorsed by, or sponsored by Google. Google Translate is a trademark of Google LLC.

## Chrome Web Store Limited Use

The use of information received from Google APIs will adhere to the Chrome Web Store User Data Policy, including the Limited Use requirements.

## Permissions

| Permission                       | Why Qriw needs it                                                                                                                                    |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `storage`                        | Save preferences, excluded sites, and the welcome-dismissed flag.                                                                                    |
| `contextMenus`                   | Add the right-click translation item.                                                                                                                |
| `activeTab`                      | Give Qriw temporary access to the active tab when you invoke it.                                                                                     |
| `clipboardWrite`                 | Copy the source text or translation when you press a copy button.                                                                                    |
| Translation endpoint host access | Send requests only to `https://translate.googleapis.com/*`.                                                                                          |
| `scripting` (Chrome build only)  | Read the current selection from frames when prefilling the toolbar popup.                                                                            |
| Content script on all sites      | Show the icon and bubble on pages. The selection is read locally to decide whether to show the icon and is sent only when you ask for a translation. |

Qriw does not request access to `tabs`, `webRequest`, `webNavigation`, `notifications`, `offscreen`,
`unlimitedStorage`, `downloads`, `history`, `bookmarks`, or `cookies`.

The Firefox build declares `websiteContent` under
`browser_specific_settings.gecko.data_collection_permissions.required` because selected or typed
text is transmitted to the translation provider. No other data-collection categories are declared.

## Support

Qriw Translate is an open-source project. Report bugs, ask privacy questions, or request support in
the [GitHub issue tracker](https://github.com/oxcodexo/qriw-translate/issues).
