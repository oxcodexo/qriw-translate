# Store assets

Real captures of the Qriw Translate UI for the AMO and Chrome Web Store listings. Captured on
2026-12-06 against the Chrome MV3 build from WXT.

| File                                                                           | Size     | Contents                                       |
| ------------------------------------------------------------------------------ | -------- | ---------------------------------------------- |
| [`screenshot-01-translation-bubble.png`](screenshot-01-translation-bubble.png) | 1280x800 | Translation bubble over a French article       |
| [`screenshot-02-language-picker.png`](screenshot-02-language-picker.png)       | 1280x800 | Open target-language picker                    |
| [`screenshot-03-toolbar-popup.png`](screenshot-03-toolbar-popup.png)           | 1280x800 | Toolbar popup with an English-to-French result |
| [`screenshot-04-options.png`](screenshot-04-options.png)                       | 1280x800 | Options page with the primary-language list    |
| [`screenshot-05-rtl-dark-mode.png`](screenshot-05-rtl-dark-mode.png)           | 1280x800 | Arabic source in dark mode, English result     |
| [`chrome-promo-tile-440x280.png`](chrome-promo-tile-440x280.png)               | 440x280  | Chrome promotional tile                        |

All files are PNG in sRGB with no transparency. The screenshots are exactly `1280x800`; the Chrome
promotional tile is exactly `440x280`.

## Capture source

- The content script, popup, and options page are the real extension UI from the unpacked Chrome MV3
  build in `.output/chrome-mv3`, loaded into headless Chromium by the capture script.
- The bubble, picker, and dark-mode screenshots use clean demo articles embedded in
  `scripts/capture-store-assets.mjs`. Nothing in the demo pages is part of the extension.
- The extension sends translation requests to `https://translate.googleapis.com/translate_a/single`.
  The capture script intercepts those requests through the Chrome DevTools Protocol on the extension
  service worker and fulfills them with fixed, realistic responses. This only stabilises the network
  payload; the rendered UI and its behaviour are real.
- The popup is captured at its natural `380x500` size and composited onto a clean Qriw-brand
  background at `1280x800` with ImageMagick. The other screenshots are rendered at 2x and downscaled
  with Lanczos for crisp text.
- No browser chrome, address bar, local URL, debug control, or personal data appears in any image.

## Reproduce

Prerequisites: Node 24, pnpm, Chromium, ImageMagick 7 (`magick`), and the Noto Sans, Noto Serif, and
Noto Sans Arabic fonts (fallbacks are declared, but the captures were made with these fonts).

```sh
pnpm install
pnpm build:chrome
node scripts/capture-store-assets.mjs
```

The script starts the demo pages on a random loopback port, launches headless Chromium with the
unpacked Chrome build, drives the real UI through CDP, writes the PNGs to this directory, and shuts
down Chromium and the server. It overwrites existing files.

Verify the dimensions with:

```sh
magick identify -format '%f %wx%h\n' store/assets/*.png
```
