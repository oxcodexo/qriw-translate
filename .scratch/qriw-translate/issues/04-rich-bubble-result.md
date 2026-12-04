# 04: Rich bubble result

**What to build:** The bubble becomes the full result surface described in the spec. It shows the detected language name, romanization when available, compact dictionary and definition data for single words, a source block collapsed to about four lines with "Show more", copy and listen actions on source and translation, and an "Open in Google Translate" link. Dictionary data is capped at three alternatives per part of speech, two definitions per part of speech, and six definitions total, and the block is hidden when the provider returns none. TTS uses the browser speech synthesis API, listens for voices becoming available, picks a matching voice when possible, falls back to the default voice, hides listen buttons when no voice exists, and cancels speech when a new utterance starts or the bubble closes. Copy prefers the Clipboard API, falls back to a temporary textarea plus copy command, and shows "Copied" for about 1.5 seconds or an inline error. The bubble follows system dark mode, keeps its chrome LTR while source, translation, and dictionary text use automatic direction, fits small viewports with internal scrolling, and respects reduced motion and focus rings.

**Blocked by:** 02 — Translation in the bubble; 03 — Primary language, language catalog, and options shell

**Status:** ready-for-agent

- [ ] The bubble shows the detected source language name and the target language.
- [ ] Romanization is shown for source and translation when the provider returns it, and omitted cleanly when absent.
- [ ] Single-word results show dictionary alternatives and definitions within the caps; the block is hidden entirely when the provider returns none.
- [ ] The source block collapses to about four lines and expands with "Show more".
- [ ] Copy actions copy the correct source or translation text, show "Copied" for about 1.5 seconds, fall back when the Clipboard API is unavailable, and show an inline error when copying fails.
- [ ] Listen actions use a matching voice when available, fall back to the default voice, hide when no suitable voice exists, and cancel when another utterance starts or the bubble closes.
- [ ] "Open in Google Translate" opens a new tab with the detected source, target, and encoded text using `noopener,noreferrer`.
- [ ] RTL source, translation, and dictionary text render correctly with automatic direction; the bubble chrome stays LTR.
- [ ] The bubble follows system dark mode, stays within the viewport with internal scrolling on small screens, and respects reduced motion and visible focus rings.
