# 01: Release identity and manifest metadata

**What to build:** Give the first public release a permanent identity. Replace the placeholder Firefox add-on ID with the approved UUID, bump the project to `1.0.0`, add the public project homepage to both browser manifests, and update the release-facing identity references so the built artifacts agree.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] The Firefox manifest uses the permanent ID `{07e5b2ff-40d0-4759-a7d9-08e01d022fd7}` instead of the placeholder email-like ID.
- [x] The project version is `1.0.0` in the package metadata and both built manifests.
- [x] Both built manifests declare `https://github.com/oxcodexo/qriw-translate` as the homepage.
- [x] The README no longer calls the Firefox ID a placeholder and no longer describes the release as unlisted.
- [x] No extension runtime behaviour, permission, or translation-provider behaviour changes.
- [x] `pnpm check`, `pnpm build:firefox`, and `pnpm build:chrome` pass.

## Comments

- Implemented in `e9d007f` and merged in `0c0e30d`.
- Verified with `pnpm check`, `pnpm build:firefox`, and `pnpm build:chrome`.
- The built manifests use the permanent ID, version `1.0.0`, and the public homepage. No runtime,
  permission, or provider behaviour changed.
- Code review completed on the integration branch; the findings were addressed in `a120ec4`.
