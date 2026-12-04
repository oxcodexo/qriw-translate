# 04: Rich bubble result

**What to build:** The bubble becomes the full result surface described in the spec. It shows the detected language name, romanization when available, compact dictionary and definition data for single words, a source block collapsed to about four lines with "Show more", copy and listen actions on source and translation, and an "Open in Google Translate" link. Dictionary data is capped at three alternatives per part of speech, two definitions per part of speech, and six definitions total, and the block is hidden when the provider returns none. TTS uses the browser speech synthesis API, listens for voices becoming available, picks a matching voice when possible, falls back to the default voice, hides listen buttons when no voice exists, and cancels speech when a new utterance starts or the bubble closes. Copy prefers the Clipboard API, falls back to a temporary textarea plus copy command, and shows "Copied" for about 1.5 seconds or an inline error. The bubble follows system dark mode, keeps its chrome LTR while source, translation, and dictionary text use automatic direction, fits small viewports with internal scrolling, and respects reduced motion and focus rings.

**Blocked by:** 02 — Translation in the bubble; 03 — Primary language, language catalog, and options shell

**Status:** done

- [x] The bubble shows the detected source language name and the target language.
- [x] Romanization is shown for source and translation when the provider returns it, and omitted cleanly when absent.
- [x] Single-word results show dictionary alternatives and definitions within the caps; the block is hidden entirely when the provider returns none.
- [x] The source block collapses to about four lines and expands with "Show more".
- [x] Copy actions copy the correct source or translation text, show "Copied" for about 1.5 seconds, fall back when the Clipboard API is unavailable, and show an inline error when copying fails.
- [x] Listen actions use a matching voice when available, fall back to the default voice, hide when no suitable voice exists, and cancel when another utterance starts or the bubble closes.
- [x] "Open in Google Translate" opens a new tab with the detected source, target, and encoded text using `noopener,noreferrer`.
- [x] RTL source, translation, and dictionary text render correctly with automatic direction; the bubble chrome stays LTR.
- [x] The bubble follows system dark mode, stays within the viewport with internal scrolling on small screens, and respects reduced motion and visible focus rings.

## Comments

- Implemented in `63f2a42` (`Render rich bubble results`) and `b1c76c0` (`Polish rich bubble review findings`).
- `pnpm check` passes: typecheck, 98 tests, lint, and formatting.
- `pnpm build` passes for Firefox MV2 and Chrome MV3.
- Verified with a headless Chromium harness: detected/target language row; source and target romanization presence and omission; dictionary caps, merging, and hiding; four-line source collapse and expand; copy success, fallback, page-selection restore, and inline failure; voice matching, default fallback, hiding, and speech cancellation on a new utterance and close; Google Translate URL, target, and `noopener noreferrer`; RTL `dir="auto"` text with LTR chrome and start alignment; dark tokens; reduced motion; and small-viewport internal scrolling. The dark/reduced-motion and small-viewport runs passed 49/49 checks.
- Manual two-axis review completed after the parallel reviewers hit the usage limit. Review fixes: RTL paragraphs now use `text-align: start`; source listen stays hidden until the detected language is known; action buttons use the specified 8 px radius; dark `color-scheme` reaches the shadow content; and unexpected clipboard failures now show the inline error.
- A real Firefox/Zen manual pass remains part of ticket 11's release verification.
