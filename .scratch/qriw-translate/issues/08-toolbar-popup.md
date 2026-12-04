# 08: Toolbar popup

**What to build:** A 380 × 500 toolbar popup for translating typed or pasted text. It has a textarea, a 5,000-character counter, source and target controls, swap, translate, result actions, loading/error/empty states, and an options gear. It translates on a 400 ms typing debounce and on Ctrl/Cmd+Enter. On open it prefills the current selection best-effort by trying the top frame first and then all frames, and auto-translates that prefill once. It starts empty on restricted pages or when no content script is available. It uses the same provider messages and error mapping as the bubble, and its target override does not change the saved primary language.

**Blocked by:** 02 — Translation in the bubble; 03 — Primary language, language catalog, and options shell; 04 — Rich bubble result

**Status:** ready-for-agent

- [ ] The popup opens at about 380 × 500 px with a textarea, character counter, source/target controls, swap, translate, result actions, and an options gear.
- [ ] The popup enforces the 5,000-character cap and shows the counter.
- [ ] Typed text translates after a 400 ms debounce and on Ctrl/Cmd+Enter.
- [ ] A prefilled selection is best-effort from the top frame and then frames, translated automatically once, and not translated twice.
- [ ] The popup starts empty on restricted pages and when no content script is available.
- [ ] Loading, error, retry, empty, and result states match the bubble's behavior and error messages.
- [ ] Swap and target override work without changing the saved primary language.
- [ ] Copy, listen, and "Open in Google Translate" actions work for the popup result.
- [ ] The options gear opens the options page.
