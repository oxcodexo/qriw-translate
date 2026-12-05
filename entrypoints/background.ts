import { defineBackground } from '#imports';
import { browser } from 'wxt/browser';
import { registerContextMenu, type ContextMenuActionApi } from '../src/context-menu/background';
import { registerTranslationMessageHandler } from '../src/translation/messaging';
import { createTranslationService } from '../src/translation/service';

function actionApi(): ContextMenuActionApi | null {
  const candidate = browser as unknown as {
    action?: ContextMenuActionApi;
    browserAction?: ContextMenuActionApi;
  };
  return candidate.action ?? candidate.browserAction ?? null;
}

export default defineBackground(() => {
  const service = createTranslationService({
    fetch: globalThis.fetch.bind(globalThis),
  });

  registerTranslationMessageHandler({
    service,
    runtime: browser.runtime,
  });

  registerContextMenu({
    menus: browser.contextMenus,
    runtime: browser.runtime,
    tabs: browser.tabs,
    action: actionApi(),
  });
});
