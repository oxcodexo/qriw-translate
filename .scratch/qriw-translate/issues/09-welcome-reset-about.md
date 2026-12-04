# 09: Welcome, reset, and about

**What to build:** The first-run and recovery parts of the options page. A welcome banner explains the selection flow and privacy model, appears once, and can be dismissed. Reset-to-defaults asks for confirmation and restores the primary language from the browser UI language when supported (otherwise English), the icon selection mode, the same-language toggle off, and clears excluded sites while preserving the welcome flag. An about section explains the project and carries the "not affiliated with Google" note. The options page continues to follow system dark mode.

**Blocked by:** 03 — Primary language, language catalog, and options shell; 05 — Selection modes, same-language heuristic, and exclusions

**Status:** ready-for-agent

- [ ] The welcome banner appears on the first options visit, explains the selection flow and privacy model, and stays dismissed after dismissal.
- [ ] The welcome banner does not reappear on later visits or after reset.
- [ ] Reset asks for confirmation before changing anything.
- [ ] Reset restores the primary language from the browser UI language when supported, otherwise English; restores the icon mode; turns the same-language toggle off; and clears excluded sites.
- [ ] Reset preserves the welcome flag.
- [ ] The about section includes the project description and the "not affiliated with Google" note.
- [ ] The options page follows system dark mode throughout.
