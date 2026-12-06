# 04: Store listing copy, reviewer notes, and submission runbook

**What to build:** Write the complete submission packet for AMO and the Chrome Web Store: listing copy, categories, privacy-practice answers, permission justifications, reviewer test steps, account prerequisites, and the human submission runbook.

**Blocked by:** 01 — Release identity and manifest metadata; 02 — Public privacy disclosures and support contact; 03 — Store screenshots and promotional tile

**Status:** ready-for-agent

- [ ] The AMO listing copy includes a summary of at most 250 characters, a long description, the permanent add-on ID, version, license, categories, support URL, privacy-policy URL, and reviewer notes.
- [ ] The AMO description clearly states that selected or typed text is sent to Google’s translation endpoint only when the user requests a translation, that the endpoint is unofficial, and that Qriw is not affiliated with Google.
- [ ] The Chrome listing copy includes the single-purpose statement, long description, category, screenshots, promotional tile, privacy-policy URL, support URL, and reviewer test instructions.
- [ ] The Chrome privacy-practices section declares website content only and includes the Limited Use certification language.
- [ ] Every Chrome permission and host permission has a specific, code-checkable justification: `storage`, `contextMenus`, `activeTab`, `clipboardWrite`, `scripting`, the translation host, and the all-sites content script.
- [ ] The packet states that the extension does not execute remote code and explains the unofficial endpoint in reviewer notes.
- [ ] The runbook covers AMO and Chrome account creation, fees, 2FA, trader status, listing fields, package upload, source archive, submission, review responses, and post-publication README updates.
- [ ] The packet does not use Google branding in the product name or imply Google endorsement.
- [ ] All Markdown is Prettier-clean and `pnpm check` passes.
