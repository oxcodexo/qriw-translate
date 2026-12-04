# 03: Primary language, language catalog, and options shell

**What to build:** A settings repository and bundled language catalog that make the primary language a real user setting. The repository is typed and versioned, loads defaults, validates saved values, falls back from sync to local storage, stores excluded sites and the welcome flag locally only, and preserves the welcome flag on reset. The language catalog is the UI source of truth: codes, English names, native names, RTL flags, scripts, normalization, and search over English and native names, with no runtime language-list request. The options page opens with a searchable primary-language picker, auto-saves with a short "Saved" confirmation, and follows system dark mode. Translations use the saved primary language as the target and the setting persists across reloads. Tests cover the settings repository and catalog seams.

**Blocked by:** 02 — Translation in the bubble

**Status:** ready-for-agent

- [ ] Settings load with documented defaults on first run; unknown or invalid saved values fall back to defaults; the schema is versioned.
- [ ] Primary language, selection mode, and same-language toggle use sync storage with a local fallback; excluded sites and the welcome flag use local storage only.
- [ ] A sync storage failure falls back to local storage without breaking the extension.
- [ ] The options page shows a searchable language list with both English and native names; matching works for either name.
- [ ] Selecting a primary language auto-saves it and shows a short "Saved" confirmation; the choice persists across options reloads and extension restarts.
- [ ] A translation uses the saved primary language as its target by default.
- [ ] The language catalog has unique codes, English and native names, correct RTL flags, and script data; no runtime request fetches the language list.
- [ ] The options page follows system dark mode and is keyboard-operable.
- [ ] Settings-repository tests cover defaults, invalid values, sync fallback, local-only keys, and reset behavior; catalog tests cover invariants and English/native search.
