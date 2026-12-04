# Qriw Translate

Qriw Translate is a Firefox/Zen extension that translates selected text in an in-page bubble. This repository currently contains the first vertical slice: a loadable extension that shows the Qriw selection icon and an empty translation bubble shell. It makes no network requests and stores no selected text.

## Requirements

- Node.js 24
- pnpm 10

## Setup

```sh
pnpm install
```

`pnpm install` also runs `wxt prepare`, which generates the WXT types used by TypeScript and the editor.

## Commands

| Command              | What it does                                               |
| -------------------- | ---------------------------------------------------------- |
| `pnpm dev`           | Run the Chrome development build with hot reload           |
| `pnpm dev:firefox`   | Run the Firefox development build with hot reload          |
| `pnpm typecheck`     | Type-check with strict TypeScript                          |
| `pnpm test`          | Run the Vitest suite once                                  |
| `pnpm test:watch`    | Run Vitest in watch mode                                   |
| `pnpm lint`          | Run ESLint                                                 |
| `pnpm format:check`  | Check formatting with Prettier                             |
| `pnpm check`         | Typecheck, test, lint, and check formatting                |
| `pnpm build:firefox` | Build the Firefox MV2 extension into `.output/firefox-mv2` |
| `pnpm build:chrome`  | Build the Chrome MV3 extension into `.output/chrome-mv3`   |
| `pnpm build`         | Build both browser targets                                 |
| `pnpm zip:firefox`   | Package the Firefox MV2 build                              |
| `pnpm zip:chrome`    | Package the Chrome MV3 build                               |

## Load a temporary build

### Firefox and Zen

1. Run `pnpm build:firefox`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Choose **Load Temporary Add-on…**.
4. Select `.output/firefox-mv2/manifest.json`.

Temporary add-ons are removed when the browser restarts; repeat these steps after a restart.

#### Flatpak Firefox or Zen

A Flatpak browser cannot read the rest of the build directory when you select `manifest.json`; the content script then fails with `Unable to load script` and no icon appears. Load a packaged archive instead:

```sh
pnpm zip:firefox
cp .output/qriw-translate-0.1.0-firefox.zip .output/qriw-firefox.xpi
```

In step 4, select `.output/qriw-firefox.xpi` instead. The archive contains the manifest, icons, and content script, so the sandbox does not need access to the rest of the repository. If the file picker does not show the hidden `.output` folder, press `Ctrl+L` and paste the path. If it still cannot reach the repository, copy the archive to `~/Downloads/qriw-firefox.xpi` and select that instead. Alternatively, grant the Flatpak app read-only access to the repository with Flatseal and load `manifest.json` as usual.

### Chrome

1. Run `pnpm build:chrome`.
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. Choose **Load unpacked** and select `.output/chrome-mv3`.

## Use it

Select text on a normal page with the mouse or keyboard. After the selection settles, a 24 px Qriw icon appears near the selection end. Click it to open the bubble; the source text and a close control are shown. The icon remains visible.

The bubble closes on outside click, Escape, page scroll, window resize, selection collapse, or the close button. Scrolling inside the bubble does not close it. Selections in inputs, textareas, PDFs, and restricted pages are ignored. Contenteditable regions and iframes work.

## Privacy

This slice makes no network requests and does not persist or log selected text. Translation arrives in a later slice.
