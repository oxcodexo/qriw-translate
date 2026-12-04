# 06: Bubble language controls and never-show action

**What to build:** The bubble's language controls. The source language can be overridden for the current bubble, the target language can be overridden for the current bubble, and the target override resets when the bubble closes. The language pickers are searchable over the bundled catalog. Swap moves the current translation into the source block, sets the new source to the previous target, sets the new target to the previous source, and translates again. The footer's "Never show on this site" action adds the current hostname to the local exclusion list and closes the bubble.

**Blocked by:** 03 — Primary language, language catalog, and options shell; 04 — Rich bubble result; 05 — Selection modes, same-language heuristic, and exclusions

**Status:** ready-for-agent

- [ ] The bubble lets the user override the detected source language for the current bubble and translates again.
- [ ] The bubble lets the user override the target language for the current bubble and translates again without changing the saved primary language.
- [ ] The target override resets when the bubble closes; the saved primary language remains the default.
- [ ] Source and target pickers are searchable by English and native language names.
- [ ] Swap moves the current translation into the source block, reverses source and target, and translates the new pair.
- [ ] "Never show on this site" adds the current hostname to the local exclusion list and closes the bubble.
- [ ] The bubble handles a provider result where source equals target with the specified "already in [language]" message.
