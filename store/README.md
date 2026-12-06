# Qriw Translate store packet

Submission packet for the Qriw Translate `1.0.0` release on Firefox Add-ons (AMO) and the Chrome
Web Store.

## Release identity

| Field                | Value                                                                     |
| -------------------- | ------------------------------------------------------------------------- |
| Product name         | Qriw Translate                                                            |
| Version              | `1.0.0`                                                                   |
| Firefox add-on ID    | `{07e5b2ff-40d0-4759-a7d9-08e01d022fd7}`                                  |
| License              | MIT                                                                       |
| Homepage             | https://github.com/oxcodexo/qriw-translate                                |
| Support              | https://github.com/oxcodexo/qriw-translate/issues                         |
| Privacy policy       | https://github.com/oxcodexo/qriw-translate/blob/main/PRIVACY.md           |
| Translation endpoint | `https://translate.googleapis.com/translate_a/single` (unofficial Google) |

The Firefox add-on ID is permanent. Do not change it after the first AMO submission. The Chrome
build does not use an add-on ID.

## Documents

- [AMO listing copy](amo.md)
- [Chrome Web Store listing copy and privacy practices](chrome.md)
- [Reviewer notes](reviewer-notes.md)
- [Submission runbook](runbook.md)
- [Release evidence](release-evidence.md)
- [Asset index and capture notes](assets/README.md)

## Store assets

### Screenshots (`1280x800` PNG)

1. [Translation bubble](assets/screenshot-01-translation-bubble.png)
2. [Open language picker](assets/screenshot-02-language-picker.png)
3. [Toolbar popup](assets/screenshot-03-toolbar-popup.png)
4. [Options page](assets/screenshot-04-options.png)
5. [RTL and dark-mode result](assets/screenshot-05-rtl-dark-mode.png)

### Chrome promotional tile (`440x280` PNG)

- [Qriw Translate promotional tile](assets/chrome-promo-tile-440x280.png)

### Store icon

- [`public/icon/128.png`](../public/icon/128.png)

## Decisions recorded for this release

- The first public version is `1.0.0`.
- The privacy policy is hosted as the GitHub-rendered `PRIVACY.md`. No GitHub Pages site or custom
  domain is used.
- Support is handled through the public GitHub issue tracker. A public support email is entered
  directly in the store dashboards and is not committed to the repository.
- AMO categories are Language Support and Search Tools. The Chrome category is Tools.
- The translation provider remains the fixed, unofficial Google endpoint. The listing and privacy
  policy disclose that it is unofficial and that Qriw is not affiliated with Google.
- Edge Add-ons is out of scope for this release. The Chrome MV3 package can be reused later.

## Human-only steps

Creating the AMO and Chrome Web Store developer accounts, paying the Chrome registration fee,
enabling two-factor authentication, completing the trader/non-trader declaration, entering a
support email, and clicking the final submit buttons are human steps. See the
[submission runbook](runbook.md).
