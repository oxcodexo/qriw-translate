# 01: Release identity and manifest metadata

**What to build:** Give the first public release a permanent identity. Replace the placeholder Firefox add-on ID with the approved UUID, bump the project to `1.0.0`, add the public project homepage to both browser manifests, and update the release-facing identity references so the built artifacts agree.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The Firefox manifest uses the permanent ID `{07e5b2ff-40d0-4759-a7d9-08e01d022fd7}` instead of the placeholder email-like ID.
- [ ] The project version is `1.0.0` in the package metadata and both built manifests.
- [ ] Both built manifests declare `https://github.com/oxcodexo/qriw-translate` as the homepage.
- [ ] The README no longer calls the Firefox ID a placeholder and no longer describes the release as unlisted.
- [ ] No extension runtime behaviour, permission, or translation-provider behaviour changes.
- [ ] `pnpm check`, `pnpm build:firefox`, and `pnpm build:chrome` pass.
