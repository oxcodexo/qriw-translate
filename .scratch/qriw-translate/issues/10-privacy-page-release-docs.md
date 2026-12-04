# 10: Privacy page and release docs

**What to build:** The privacy and release documentation deliverables. The in-extension privacy page is static, self-contained, and linked from options, with no remote assets or scripts. README documents development, build, temporary-load, and AMO signing steps. PRIVACY.md and the MIT license are present. The Firefox manifest includes a data-collection declaration for website content, a minimal permission set, and a documented placeholder extension ID that must be made unique and stable before signing. The permission audit confirms the extension does not request unnecessary permissions.

**Blocked by:** 01 — Loadable extension with selection icon and bubble shell; 09 — Welcome, reset, and about

**Status:** ready-for-agent

- [ ] The in-extension privacy page is static, self-contained, has no remote assets or scripts, and is linked from the options page.
- [ ] The privacy page explains what is sent, when it is sent, what is stored, and the unofficial-provider risk.
- [ ] README covers development, Firefox and Chrome builds, temporary loading, and AMO signing.
- [ ] PRIVACY.md and the MIT license are present at the repo root.
- [ ] The Firefox build declares website-content data collection and uses the minimal permission set from the spec.
- [ ] The permission audit confirms no `tabs`, `webRequest`, `webNavigation`, `notifications`, `offscreen`, `unlimitedStorage`, `downloads`, `history`, `bookmarks`, or `cookies` permissions.
- [ ] The placeholder extension ID is documented as needing a unique, stable value before signing.
- [ ] The in-extension privacy page and PRIVACY.md agree on the data flow.
