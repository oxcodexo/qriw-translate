# 03: Store screenshots and promotional tile

**What to build:** Create the real visual assets required by the store listings. Capture the current extension UI at store dimensions and add a Chrome promotional tile, with a short asset README that records how the images were produced.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Five store screenshots are committed as `1280x800` PNGs: the translation bubble, an open language picker, the toolbar popup, the options page, and an RTL or dark-mode result.
- [x] The screenshots show the real extension UI, not a mock-up or the local test harness.
- [x] The screenshots contain no local test URLs, debug controls, browser chrome, personal data, or placeholder text.
- [x] A `440x280` Chrome promotional tile is committed as a PNG and uses the Qriw brand without Google branding.
- [x] A short asset README records the capture source, dimensions, and the command or procedure used to reproduce the images.
- [x] The screenshots and promotional tile are referenced from the store packet with stable relative paths.
- [x] The image files are valid PNGs and the dimensions can be checked by the release audit.

## Comments

- Implemented in `fb267b5` and merged in `2a2b6d7`.
- Recaptured with `node scripts/capture-store-assets.mjs` after the review refactor; all six PNGs
  regenerate with the same content.
- `pnpm audit:release` checks the five `1280x800` screenshots and the `440x280` tile.
- Visual check: real UI, no browser chrome, local URLs, debug controls, personal data, or placeholder
  text.
