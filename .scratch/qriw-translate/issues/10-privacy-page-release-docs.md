# 10: Privacy page and release docs

**What to build:** The privacy and release documentation deliverables. The in-extension privacy page is static, self-contained, and linked from options, with no remote assets or scripts. README documents development, build, temporary-load, and AMO signing steps. PRIVACY.md and the MIT license are present. The Firefox manifest includes a data-collection declaration for website content, a minimal permission set, and a documented placeholder extension ID that must be made unique and stable before signing. The permission audit confirms the extension does not request unnecessary permissions.

**Blocked by:** 01 — Loadable extension with selection icon and bubble shell; 09 — Welcome, reset, and about

**Status:** done

- [x] The in-extension privacy page is static, self-contained, has no remote assets or scripts, and is linked from the options page.
- [x] The privacy page explains what is sent, when it is sent, what is stored, and the unofficial-provider risk.
- [x] README covers development, Firefox and Chrome builds, temporary loading, and AMO signing.
- [x] PRIVACY.md and the MIT license are present at the repo root.
- [x] The Firefox build declares website-content data collection and uses the minimal permission set from the spec.
- [x] The permission audit confirms no `tabs`, `webRequest`, `webNavigation`, `notifications`, `offscreen`, `unlimitedStorage`, `downloads`, `history`, `bookmarks`, or `cookies` permissions.
- [x] The placeholder extension ID is documented as needing a unique, stable value before signing.
- [x] The in-extension privacy page and PRIVACY.md agree on the data flow.

## Comments

### 2026-12-05 — Implementation and review

Delivered in `49b7ba5` (`Add privacy page and release docs`) with review fixes in `6556ffd` (`Address privacy and release docs review findings`).

- `pnpm check` passes: strict TypeScript, 181 tests across 17 files, ESLint, and Prettier.
- `pnpm build` passes for Chrome MV3 and Firefox MV2. The static `public/privacy.html` page is copied into both builds, has no `<script>` tags or remote asset references, and is linked from the options About section.
- `pnpm audit:permissions` passes both built manifests. Firefox requests `storage`, `contextMenus`, `activeTab`, `clipboardWrite`, and the translation endpoint host; Chrome adds `scripting` for popup prefill. The audit also checks optional permissions, rejects the forbidden permission list, and requires exactly `websiteContent` as the only Firefox data-collection category.
- `web-ext lint` reports 0 errors and 0 notices. Its one warning, `KEY_FIREFOX_ANDROID_UNSUPPORTED_BY_MIN_VERSION`, is documented in the README: the data-collection declaration requires Firefox for Android 142 while the desktop minimum is 140, and mobile Firefox is out of scope for v1.
- The privacy page and PRIVACY.md agree on what is sent, when it is sent, what is stored, the memory-only cache, the unofficial-provider risk, permissions, and the user-initiated Google Translate link. That link places the source text in the new tab's URL, which the privacy docs disclose.
- README documents development, both builds, temporary loading (including the Flatpak archive path), AMO unlisted signing by API or upload, the placeholder ID `qriw-translate@qriw.dev` that must become unique and stable before signing, and the permission/data-collection audit.
- `LICENSE` contains the MIT license, and `PRIVACY.md` is at the repo root. AMO signing remains deferred until credentials exist.

**2026-12-05 — Release-verification fix.**

Release verification found the in-extension privacy page was missing the Firefox `websiteContent` data-collection declaration that `PRIVACY.md` already carried, so the "privacy page and PRIVACY.md agree" criterion was incomplete. `83dc04a` adds the paragraph to `public/privacy.html`, which is copied into both builds and the Firefox archive.

Rechecked in Firefox 161 and Zen 1.25b: the options About section links to `privacy.html`, the bundled page loads with the declaration and a back link, and `unzip -p .output/qriw-firefox.xpi privacy.html` contains it.
