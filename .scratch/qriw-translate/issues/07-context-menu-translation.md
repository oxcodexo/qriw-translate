# 07: Context menu translation

**What to build:** A right-click "Translate selection with Qriw" menu item for selection contexts only, created on install and startup. Choosing it sends the selected text and frame ID to the content script in that frame, which opens the bubble and translates. It works in the top frame and in iframes, and it still works on excluded sites because it is a manual surface. On restricted pages it fails with a generic warning rather than a broken bubble.

**Blocked by:** 02 — Translation in the bubble; 03 — Primary language, language catalog, and options shell; 05 — Selection modes, same-language heuristic, and exclusions

**Status:** ready-for-agent

- [ ] The context menu item appears only for selection contexts and uses the static label "Translate selection with Qriw".
- [ ] The item is created on install and on startup and is not duplicated.
- [ ] Choosing it translates the selected text in the bubble in the top frame.
- [ ] Choosing it in an iframe translates that frame's selection in a bubble in that frame.
- [ ] The action still works on an excluded site, because manual translation is not suppressed.
- [ ] Restricted pages produce a generic warning and do not leave a broken bubble.
- [ ] The menu item is not present for non-selection contexts and there is no page-translation item.
