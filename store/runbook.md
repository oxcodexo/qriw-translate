# Submission runbook

Human release steps for publishing Qriw Translate `1.0.0`. The repository work is complete when the
release audit and package checks pass; the steps below require account access, payment, identity
details, and the final store submissions.

## Before starting

- [ ] Confirm the version is `1.0.0` in `package.json` and both built manifests.
- [ ] Confirm the Firefox add-on ID is `{07e5b2ff-40d0-4759-a7d9-08e01d022fd7}`.
- [ ] Run `pnpm check` on the final commit.
- [ ] Run `pnpm build` and `pnpm audit:permissions`.
- [ ] Create `.output/qriw-firefox.xpi` with `pnpm package:firefox`.
- [ ] Create `.output/qriw-translate-1.0.0-chrome.zip` with `pnpm zip:chrome`.
- [ ] Create `.output/qriw-translate-1.0.0-sources.zip` with `pnpm zip:firefox`.
- [ ] Run `pnpm audit:release` after the archives exist. It verifies the packages and writes the
      SHA-256 hashes, build date, and release commit to
      [release-evidence.md](release-evidence.md). `pnpm release:prepare` runs the whole sequence.
- [ ] Decide which public support email will appear on the listings. Do not commit it.
- [ ] Decide the publisher name. It appears publicly on both stores.
- [ ] Decide the trader/non-trader status for the Chrome Web Store. Answer according to your legal
      situation; this runbook is not legal advice.

## Repository publication

- [ ] Merge the release branch into `main` and push it before opening the store dashboards.
- [ ] Open https://github.com/oxcodexo/qriw-translate/blob/main/PRIVACY.md and confirm the Support
      and Chrome Limited Use sections render on the public page.
- [ ] Confirm the README and [store packet](README.md) links resolve on `main`.
- [ ] Confirm [release-evidence.md](release-evidence.md) is present on `main`.

## AMO

AMO listing is free. You need a Mozilla account and a developer display name.

### Account and submission

- [ ] Create or sign in to the Mozilla account at https://addons.mozilla.org/.
- [ ] Open the Developer Hub and set the developer display name.
- [ ] Choose **Submit a New Add-on**.
- [ ] Upload `.output/qriw-firefox.xpi`.
- [ ] Choose **Listed** and **Firefox Desktop**.
- [ ] Upload `.output/qriw-translate-1.0.0-sources.zip` when the source-code field appears.
- [ ] Confirm the add-on ID and version in the upload summary.

### Listing fields

- [ ] Name: `Qriw Translate`.
- [ ] Summary and description: copy from [amo.md](amo.md).
- [ ] License: MIT.
- [ ] Categories: Language Support and Search Tools.
- [ ] Homepage: https://github.com/oxcodexo/qriw-translate.
- [ ] Support website: https://github.com/oxcodexo/qriw-translate/issues.
- [ ] Support email: enter the public support address.
- [ ] Privacy policy: https://github.com/oxcodexo/qriw-translate/blob/main/PRIVACY.md.
- [ ] Upload the five screenshots in the order listed in [amo.md](amo.md).
- [ ] Upload `public/icon/128.png` as the listing icon if the dashboard asks for one.
- [ ] Leave the experimental and payment options off.
- [ ] Paste the notes for reviewers from [reviewer-notes.md](reviewer-notes.md).
- [ ] Submit for review.

### After submission

- [ ] Monitor the developer contact address for reviewer questions.
- [ ] If AMO requests a source build, point to the build instructions in
      [reviewer-notes.md](reviewer-notes.md).
- [ ] If AMO questions the unofficial endpoint, explain that it is fixed, user-initiated, disclosed
      in the listing and privacy policy, and not a Google-supported API.
- [ ] After approval, copy the public listing URL into the README and repository homepage.

## Chrome Web Store

The Chrome Web Store requires a Google developer account, a one-time registration fee (currently
five US dollars; the checkout is authoritative), and two-factor authentication before publishing.

### Account and submission

- [ ] Register at https://chrome.google.com/webstore/devconsole.
- [ ] Pay the one-time registration fee.
- [ ] Enable 2FA on the Google account.
- [ ] Set the publisher name and public contact email.
- [ ] Complete the trader/non-trader declaration.
- [ ] Create a new item and upload `.output/qriw-translate-1.0.0-chrome.zip`.
- [ ] Confirm `manifest.json` is at the archive root and the version is `1.0.0`.

### Listing fields

- [ ] Name: `Qriw Translate`.
- [ ] Short description: copy from [chrome.md](chrome.md).
- [ ] Long description: copy from [chrome.md](chrome.md).
- [ ] Category: Tools. Language: English.
- [ ] Homepage: https://github.com/oxcodexo/qriw-translate.
- [ ] Support URL: https://github.com/oxcodexo/qriw-translate/issues.
- [ ] Privacy policy: https://github.com/oxcodexo/qriw-translate/blob/main/PRIVACY.md.
- [ ] Upload the 128x128 store icon, five screenshots, and the 440x280 promotional tile.
- [ ] Set distribution to public in all regions.

### Privacy practices

- [ ] Single purpose: copy the statement from [chrome.md](chrome.md).
- [ ] Remote code: **No**.
- [ ] Data usage: website content only. Mark every other category as not used.
- [ ] Limited Use: paste the statement and certify the Limited Use requirements.
- [ ] Permission justifications: paste each row from [chrome.md](chrome.md).
- [ ] Reviewer test instructions: paste from [reviewer-notes.md](reviewer-notes.md).
- [ ] Submit for review.

### After submission

- [ ] Monitor the developer contact address for reviewer questions.
- [ ] If the review questions broad site access, explain that the content script only shows the icon
      and bubble, reads the selection locally, and sends text only after a user action.
- [ ] If the review questions the translation endpoint, explain that it is fixed, disclosed, and
      user-initiated, and that no page URL or identifier is sent.
- [ ] After approval, copy the public listing URL into the README and repository homepage.

## Review responses

### Request for more information

Reply with the relevant section of [reviewer-notes.md](reviewer-notes.md). Keep the answer specific:
what data is read, when it is sent, which endpoint receives it, and why each permission is needed.

### Rejection or policy concern

1. Read the exact policy cited.
2. Compare it with the listing copy and privacy policy.
3. Fix the copy, the disclosure, or the code as needed.
4. Rebuild and bump the version if the package changes.
5. Resubmit with a short explanation of the change.

Do not argue with the reviewer or resubmit an unchanged package without addressing the cited issue.

### Source-code request from AMO

Provide the source archive and the build commands from [reviewer-notes.md](reviewer-notes.md). The
archive contains the TypeScript source, lockfile, package metadata, and build configuration.

## Post-publication

- [ ] Add the AMO and Chrome Web Store URLs to the README.
- [ ] Add the store badges or links to the GitHub repository homepage if desired.
- [ ] Update the release evidence with the live URLs and approval dates.
- [ ] Announce the release.

## Credentials and security

- Never commit AMO API keys, Chrome credentials, or a personal support address.
- Use environment variables for `WEB_EXT_API_KEY` and `WEB_EXT_API_SECRET`.
- Keep 2FA enabled on both store accounts.
- Record only public listing URLs and package hashes in the repository.
