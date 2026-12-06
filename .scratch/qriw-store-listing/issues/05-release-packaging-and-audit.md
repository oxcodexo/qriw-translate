# 05: Release packaging, audit, and publication runbook

**What to build:** Turn the store packet into verified release artifacts. Add the release audit, generate the final Firefox XPI, AMO source archive, and Chrome MV3 ZIP, update the README publishing section, run all release gates, and record the exact artifacts and hashes for submission.

**Blocked by:** 01 — Release identity and manifest metadata; 02 — Public privacy disclosures and support contact; 03 — Store screenshots and promotional tile; 04 — Store listing copy, reviewer notes, and submission runbook

**Status:** done

- [x] A release-audit script checks the built manifests, archives, privacy surfaces, and store assets, and is exposed through a package script.
- [x] The audit verifies the permanent Firefox ID, version `1.0.0`, homepage URL, `websiteContent` declaration, expected permissions, and absence of forbidden permissions.
- [x] The audit verifies the Chrome MV3 manifest, version, homepage URL, expected permissions, and absence of forbidden permissions.
- [x] The audit verifies the Firefox XPI contains the extension and privacy page but not the source archive.
- [x] The audit verifies the Chrome ZIP has `manifest.json` at its root.
- [x] The audit verifies the AMO source archive contains the source, lockfile, package metadata, and build instructions.
- [x] The audit verifies the required privacy disclosures and the store asset dimensions.
- [x] The README describes listed AMO publication and Chrome Web Store publication, with build, package, source-archive, audit, and submission commands.
- [x] `pnpm check`, `pnpm build:firefox`, `pnpm build:chrome`, `pnpm package:firefox`, `pnpm zip:firefox`, `pnpm zip:chrome`, `web-ext lint`, `pnpm audit:permissions`, and the release audit pass on the final tree.
- [x] The final store packet records the version, archive names, SHA-256 hashes, build date, and release commit.
- [x] The AMO and Chrome submission checklists are complete enough for a human to submit without reconstructing decisions.

## Comments

- Implemented in `d56bdac`, `48fcff6`, and `ad717dc`; merged in `b0e83bf`.
- Review fixes in `a120ec4` (merged in `0036a7a`) share the manifest rules with
  `audit:permissions`, read the version from `package.json`, make the evidence write fail-safe,
  document the `unzip` prerequisite, and remove dead capture-script state.
- `pnpm release:prepare` passes on the final tree: checks, both builds, permission audit, Firefox
  XPI, Chrome MV3 ZIP, source archive, and release audit.
- `store/release-evidence.md` records version `1.0.0`, archive names, SHA-256 hashes, build date, and
  the release commit.
- `web-ext lint` reports 0 errors and the documented
  `KEY_FIREFOX_ANDROID_UNSUPPORTED_BY_MIN_VERSION` warning.
