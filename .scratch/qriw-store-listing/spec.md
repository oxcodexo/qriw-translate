# Qriw Translate — Store Publication Readiness

**Status:** ready-for-agent
**Date:** 2026-12-06
**Product:** Qriw Translate
**Tracker:** Local Markdown (`.scratch/qriw-store-listing/`)

---

## Problem Statement

Qriw Translate is implemented, tested, and packaged, but ordinary users cannot install it. It is only available through temporary developer loading or the built XPI. The current release documentation still describes an unlisted AMO add-on, the Firefox manifest still carries a placeholder add-on ID, there is no public privacy-policy URL for store reviewers, and there are no store screenshots, listing copy, or reviewer notes. A public listing needs a permanent identity, accurate data-collection disclosures, a complete submission packet, and a repeatable release process.

---

## Solution

Prepare a store-ready `1.0.0` release for Firefox Add-ons (AMO) and the Chrome Web Store (CWS).

The release will use a permanent Firefox add-on ID, add the public project URL to both manifests, publish the privacy policy through the public repository, add the Chrome Web Store Limited Use disclosure and a support contact, produce real store screenshots and a Chrome promotional tile, write store-specific listing copy and reviewer notes, generate both store archives plus the AMO source archive, and add a release audit and submission runbook.

The extension's runtime behaviour and translation provider do not change. Account creation, fees, two-factor authentication, and the final dashboard submissions remain human release steps, documented in the runbook.

---

## User Stories

1. As a Firefox user, I want to install Qriw Translate from AMO, so that I do not need developer mode or a manually loaded XPI.
2. As a Chrome user, I want to install Qriw Translate from the Chrome Web Store, so that installation and updates are handled by the browser.
3. As a maintainer, I want a permanent Firefox add-on ID before the first AMO submission, so that future versions are treated as updates to the same add-on.
4. As a maintainer, I want a `1.0.0` release version, so that the first public listing is distinguishable from development builds.
5. As a store reviewer, I want the Firefox and Chrome manifests to identify the project homepage, so that I can verify the publisher and source.
6. As a privacy-conscious user, I want a public privacy policy that matches the in-extension policy, so that I can understand what is sent before installing.
7. As a Chrome Web Store reviewer, I want the privacy policy to include the Limited Use statement, so that the extension's Google API data handling is explicitly disclosed.
8. As a user with a privacy question, I want a public support contact, so that I can reach the maintainer without installing the extension first.
9. As a store reviewer, I want the AMO listing to declare `websiteContent` only, so that the data-collection disclosure matches the manifest.
10. As a store reviewer, I want the Chrome privacy-practices answers to declare website content only, so that the data-use disclosure matches the code.
11. As a store reviewer, I want a clear single-purpose statement, so that I can confirm the extension is a translation tool and not a multi-purpose toolbar.
12. As a store reviewer, I want a justification for every requested permission, so that I can verify each permission is necessary.
13. As a store reviewer, I want a statement that the extension does not execute remote code, so that the MV3 package can be reviewed without ambiguity.
14. As a store reviewer, I want a reproducible source archive for the minified Firefox build, so that I can review the original TypeScript source and build steps.
15. As a store reviewer, I want reviewer notes with test steps and endpoint details, so that I can exercise the extension without an account.
16. As a prospective user, I want screenshots that show the real bubble, language picker, popup, options page, and RTL/dark-mode result, so that I know what the extension looks like before installing.
17. As a Chrome Web Store browser, I want a promotional tile, so that the listing can appear in more places in the store.
18. As a maintainer, I want listing copy that discloses the unofficial Google endpoint and the lack of affiliation, so that users are not surprised and the listing is not misleading.
19. As a maintainer, I want the store listing to avoid Google branding in the product name and icon, so that the listing does not imply endorsement.
20. As a maintainer, I want the AMO summary and description to disclose the selected text transmission, so that Firefox's data-collection consent and the listing agree.
21. As a maintainer, I want a release audit that checks manifests, archives, privacy text, and store assets, so that a broken package cannot be submitted accidentally.
22. As a maintainer, I want the README to describe listed AMO and Chrome Web Store releases instead of unlisted signing, so that the release instructions match reality.
23. As a maintainer, I want a submission runbook with account, payment, 2FA, listing, and review steps, so that the human-only release work is repeatable.
24. As a maintainer, I want the store packet to record the final package hashes and versions, so that the submitted artifacts are identifiable.
25. As a maintainer, I want a clean integration branch and closed tickets after verification, so that the release work is reviewable and traceable.
26. As a user, I want the extension to keep its current privacy behaviour, so that publishing does not introduce analytics, history, or telemetry.

---

## Implementation Decisions

- The first public release is version `1.0.0`.
- The permanent Firefox add-on ID is the UUID `{07e5b2ff-40d0-4759-a7d9-08e01d022fd7}`. It replaces the placeholder email-like ID and must not change after the first AMO submission.
- Both browser manifests declare the public project homepage. The extension name remains `Qriw Translate`; no Google branding is added to the name, icon, or store title.
- The public privacy-policy URL is the GitHub-rendered `PRIVACY.md` at `https://github.com/oxcodexo/qriw-translate/blob/main/PRIVACY.md`. This avoids duplicating the policy on GitHub Pages and avoids a public page containing an extension-only `options.html` back link. The policy must remain reachable without authentication.
- The privacy policy and the in-extension privacy page gain a public support section pointing to `https://github.com/oxcodexo/qriw-translate/issues`.
- The privacy policy and the in-extension privacy page gain the Chrome Web Store Limited Use statement: “The use of information received from Google APIs will adhere to the Chrome Web Store User Data Policy, including the Limited Use requirements.”
- The Firefox data-collection declaration remains exactly `websiteContent`; no optional or technical data categories are added.
- The Chrome privacy-practices disclosure declares website content only. It does not declare web history, user activity, personally identifiable information, authentication information, or personal communications.
- Store assets are real captures of the current extension UI, not mock-ups: a translation bubble, an open language picker, the toolbar popup, the options page, and an RTL or dark-mode result. Screenshots are `1280x800` PNGs. The Chrome promotional tile is a `440x280` PNG. A `1400x560` marquee image is optional and not required for the first submission.
- Store listing copy lives in a dedicated store packet with separate AMO and Chrome documents, shared reviewer notes, and a submission runbook. The AMO summary stays within 250 characters. The Chrome description and permission justifications are written for the dashboard's fields.
- The AMO listing uses the Language Support category, plus Search Tools as the second category. The Chrome listing uses the Tools category.
- The AMO source archive is generated from the WXT source-zip output and must include the source, lockfile, build configuration, and reproducible build instructions. The XPI itself remains source-free.
- The Chrome archive is the MV3 build with `manifest.json` at the archive root.
- A release-audit script becomes the single verification seam for store readiness. It reads the built manifests, archives, privacy files, and store assets and fails on missing or inconsistent release metadata. It complements, rather than replaces, the existing permission audit.
- The README's AMO section changes from unlisted signing to listed publication, with Chrome Web Store instructions and a pointer to the store packet.
- Human-only steps are explicitly separated from agent work: creating AMO and Chrome developer accounts, paying the Chrome registration fee, enabling 2FA, declaring trader status, entering a public support email if required by the dashboard, and clicking the final submit buttons.
- The translation provider remains the current unofficial Google endpoint. The listing and privacy policy disclose that it is unofficial and that Qriw is not affiliated with Google. Replacing the provider is a separate product decision.

---

## Testing Decisions

A good test here checks externally observable release artefacts, not the internal structure of the documentation generator or screenshot tooling. The highest seam is the release-audit script run after both production builds, because it sees exactly what a store reviewer would receive.

- The release audit verifies the Firefox manifest has the permanent ID, version `1.0.0`, homepage URL, `websiteContent` data declaration, and no unexpected permissions.
- The release audit verifies the Chrome manifest is MV3, has version `1.0.0`, homepage URL, the expected permissions, and no forbidden permissions.
- The release audit verifies the XPI contains the built extension and privacy page but no source archive, and that the Chrome ZIP has `manifest.json` at its root.
- The release audit verifies the AMO source archive contains the source tree, lockfile, package metadata, and build instructions.
- The release audit verifies the public privacy policy and the bundled privacy page both contain the support contact and the Chrome Limited Use statement.
- The release audit verifies the store screenshots are `1280x800` PNGs and the Chrome promotional tile is `440x280`.
- A small file-level test checks that the privacy policy and bundled privacy page stay aligned on the required disclosure phrases, following the existing settings and protocol tests that assert externally visible data shapes.
- Existing `pnpm check`, `web-ext lint`, `pnpm audit:permissions`, Firefox/Chrome builds, and the browser smoke suite remain release gates.
- Visual screenshot generation is checked by image dimensions and by a manual review that the captures show real extension UI and no local test-harness chrome.

---

## Out of Scope

- Creating AMO or Chrome Web Store developer accounts.
- Paying the Chrome Web Store registration fee, enabling 2FA, or completing trader/non-trader declarations.
- Submitting the packages to the stores or responding to store review decisions.
- Publishing an Edge Add-ons listing. The Chrome MV3 package can be reused later.
- Replacing the unofficial Google translation endpoint with a supported provider.
- Adding new extension features, UI redesigns, localization, analytics, or history.
- Changing the existing selection, translation, popup, options, context-menu, or privacy behaviour.
- GitHub Pages hosting or a custom domain for the privacy policy.

---

## Further Notes

The store reviewers may question the unofficial Google endpoint. The submission packet must be transparent: the endpoint is fixed, selected text is sent only after a user action, there is no account, no remote code, no analytics, and no stored history. The listing must not imply Google endorsement.

The Chrome Web Store registration fee is currently five US dollars and is a one-time account fee, but the dashboard checkout is authoritative. The AMO listing itself is free. Review times are not guaranteed; the runbook should describe how to respond to a rejection or a request for more information.

The permanent add-on ID is immutable after the first AMO submission. If the maintainer later wants a domain-based ID, that decision must be made before the first upload, not after.

The final store packet should record the exact version, archive names, SHA-256 hashes, build date, and the commit used for the release. Store URLs should be added to the README only after the listings are live.
