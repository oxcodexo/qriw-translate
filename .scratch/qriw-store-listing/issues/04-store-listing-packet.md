# 04: Store listing copy, reviewer notes, and submission runbook

**What to build:** Write the complete submission packet for AMO and the Chrome Web Store: listing copy, categories, privacy-practice answers, permission justifications, reviewer test steps, account prerequisites, and the human submission runbook.

**Blocked by:** 01 — Release identity and manifest metadata; 02 — Public privacy disclosures and support contact; 03 — Store screenshots and promotional tile

**Status:** done

- [x] The AMO listing copy includes a summary of at most 250 characters, a long description, the permanent add-on ID, version, license, categories, support URL, privacy-policy URL, and reviewer notes.
- [x] The AMO description clearly states that selected or typed text is sent to Google’s translation endpoint only when the user requests a translation, that the endpoint is unofficial, and that Qriw is not affiliated with Google.
- [x] The Chrome listing copy includes the single-purpose statement, long description, category, screenshots, promotional tile, privacy-policy URL, support URL, and reviewer test instructions.
- [x] The Chrome privacy-practices section declares website content only and includes the Limited Use certification language.
- [x] Every Chrome permission and host permission has a specific, code-checkable justification: `storage`, `contextMenus`, `activeTab`, `clipboardWrite`, `scripting`, the translation host, and the all-sites content script.
- [x] The packet states that the extension does not execute remote code and explains the unofficial endpoint in reviewer notes.
- [x] The runbook covers AMO and Chrome account creation, fees, 2FA, trader status, listing fields, package upload, source archive, submission, review responses, and post-publication README updates.
- [x] The packet does not use Google branding in the product name or imply Google endorsement.
- [x] All Markdown is Prettier-clean and `pnpm check` passes.

## Comments

- Implemented in `3cb1d4e` and merged in `1264933`.
- Review fixes in `a120ec4` tightened the AMO wording to “only when you request a translation”,
  made asset paths relative to `store/`, and corrected the runbook build/package order.
- The runbook now includes a repository-publication section that verifies the public privacy page
  after `main` is pushed.
- `pnpm check` passes.
