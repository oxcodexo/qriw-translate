# 02: Translation in the bubble

**What to build:** Clicking the Qriw icon translates the selected text and the bubble shows loading, translation, error, and retry states. The fixed Google endpoint is the only translation provider and sits behind one async `translate(request, signal)` contract; the translation service owns request construction, response parsing, normalization, a memory-only LRU cache, cancellation, a 15-second timeout, one automatic retry for transient failures, and typed messaging. The parser concatenates translation segments and reads detected source, romanization, dictionary groups, and definitions when present, degrading gracefully when sections are missing or malformed. Error mapping covers offline/network, timeout, HTTP 429, unsupported language, empty text, text over 5,000 characters, malformed response, and source equal to target, each with the specified message and no stack trace. Tests go through the core translation seam with a fake fetch and sanitized endpoint captures. No text is sent before the explicit click, and selected text never appears in logs or history.

**Blocked by:** 01 — Loadable extension with selection icon and bubble shell

**Status:** ready-for-agent

- [ ] Clicking the icon sends only the selected text, source language, and target language to the fixed translation endpoint; no URL, page title, or browsing data is sent.
- [ ] The request uses the fixed endpoint as a POST form with `client=gtx`, `sl`, `tl`, `dt=t`, `dt=bd`, `dt=md`, `dt=rm`, and `q`.
- [ ] The bubble shows loading, then the translation and detected source; a failed request shows the mapped message and a manual Retry action.
- [ ] Offline/network failure, timeout, HTTP 429, unsupported language, empty text, text over 5,000 characters, malformed response, and source equal to target produce the specified user-facing messages.
- [ ] The request aborts at 15 seconds; one automatic retry is allowed for transient network errors or 5xx responses with a short backoff; 429 and other 4xx responses are not retried automatically.
- [ ] The translation service caches successful results in memory only (about 50 entries, about 10 minutes, keyed by source|target|text) and never persists them.
- [ ] Stale requests are cancelled or ignored when the selection, text, or languages change; late responses cannot overwrite newer ones.
- [ ] Parser tests cover translation-only, dictionary and definitions, source romanization, no dictionary, empty segments, malformed/missing sections, and HTML entities.
- [ ] Tests cover 429, timeout, offline, and malformed JSON error mapping through the service seam with a fake fetch.
- [ ] No request is made on selection, hover, page load, or icon display; no selected text appears in logs and no history is stored.
