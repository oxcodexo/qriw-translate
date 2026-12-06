# 05: Release packaging, audit, and publication runbook

**What to build:** Turn the store packet into verified release artifacts. Add the release audit, generate the final Firefox XPI, AMO source archive, and Chrome MV3 ZIP, update the README publishing section, run all release gates, and record the exact artifacts and hashes for submission.

**Blocked by:** 01 — Release identity and manifest metadata; 02 — Public privacy disclosures and support contact; 03 — Store screenshots and promotional tile; 04 — Store listing copy, reviewer notes, and submission runbook

**Status:** ready-for-agent

- [ ] A release-audit script checks the built manifests, archives, privacy surfaces, and store assets, and is exposed through a package script.
- [ ] The audit verifies the permanent Firefox ID, version `1.0.0`, homepage URL, `websiteContent` declaration, expected permissions, and absence of forbidden permissions.
- [ ] The audit verifies the Chrome MV3 manifest, version, homepage URL, expected permissions, and absence of forbidden permissions.
- [ ] The audit verifies the Firefox XPI contains the extension and privacy page but not the source archive.
- [ ] The audit verifies the Chrome ZIP has `manifest.json` at its root.
- [ ] The audit verifies the AMO source archive contains the source, lockfile, package metadata, and build instructions.
- [ ] The audit verifies the required privacy disclosures and the store asset dimensions.
- [ ] The README describes listed AMO publication and Chrome Web Store publication, with build, package, source-archive, audit, and submission commands.
- [ ] `pnpm check`, `pnpm build:firefox`, `pnpm build:chrome`, `pnpm package:firefox`, `pnpm zip:firefox`, `pnpm zip:chrome`, `web-ext lint`, `pnpm audit:permissions`, and the release audit pass on the final tree.
- [ ] The final store packet records the version, archive names, SHA-256 hashes, build date, and release commit.
- [ ] The AMO and Chrome submission checklists are complete enough for a human to submit without reconstructing decisions.
