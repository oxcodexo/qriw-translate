# 03: Primary language, language catalog, and options shell

**What to build:** A settings repository and bundled language catalog that make the primary language a real user setting. The repository is typed and versioned, loads defaults, validates saved values, falls back from sync to local storage, stores excluded sites and the welcome flag locally only, and preserves the welcome flag on reset. The language catalog is the UI source of truth: codes, English names, native names, RTL flags, scripts, normalization, and search over English and native names, with no runtime language-list request. The options page opens with a searchable primary-language picker, auto-saves with a short "Saved" confirmation, and follows system dark mode. Translations use the saved primary language as the target and the setting persists across reloads. Tests cover the settings repository and catalog seams.

**Blocked by:** 02 — Translation in the bubble

**Status:** done

- [x] Settings load with documented defaults on first run; unknown or invalid saved values fall back to defaults; the schema is versioned.
- [x] Primary language, selection mode, and same-language toggle use sync storage with a local fallback; excluded sites and the welcome flag use local storage only.
- [x] A sync storage failure falls back to local storage without breaking the extension.
- [x] The options page shows a searchable language list with both English and native names; matching works for either name.
- [x] Selecting a primary language auto-saves it and shows a short "Saved" confirmation; the choice persists across options reloads and extension restarts.
- [x] A translation uses the saved primary language as its target by default.
- [x] The language catalog has unique codes, English and native names, correct RTL flags, and script data; no runtime request fetches the language list.
- [x] The options page follows system dark mode and is keyboard-operable.
- [x] Settings-repository tests cover defaults, invalid values, sync fallback, local-only keys, and reset behavior; catalog tests cover invariants and English/native search.

## Comments

### 2026-12-04 — Implementation and verification

Delivered in `3351028` (settings, catalog, options page, saved target) with review fixes in `4191f59`.

- `pnpm check` passes: strict TypeScript, 80 tests across 7 files, ESLint, and Prettier.
- `pnpm build` passes for Chrome MV3 and Firefox MV2; both manifests include the `storage` permission and the generated `options_ui` page.
- Headless Chromium verification against the unpacked Chrome build confirmed: 133 catalog entries; search by native name (`français`) and English name (`japanese`); selecting French writes the version-1 payload to `qriw:settings` and shows "Saved"; the choice survives an options reload; dark-mode tokens apply; the search and radio controls are keyboard-reachable; and a bubble translation posts `tl=fr`.
- Repository tests cover defaults, per-field invalid values, unknown schema versions (including with a stale local mirror present), sync read/write failures, missing sync storage, fallback preference and recovery, local-only keys, normalization, and reset.
- Catalog tests cover unique codes, names, RTL flags, script data, normalization, and English/native search. Search no longer matches raw language codes.
