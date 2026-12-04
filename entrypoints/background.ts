import { defineBackground } from '#imports';
import { browser } from 'wxt/browser';
import { registerTranslationMessageHandler } from '../src/translation/messaging';
import { createTranslationService } from '../src/translation/service';

export default defineBackground(() => {
  const service = createTranslationService({
    fetch: globalThis.fetch.bind(globalThis),
  });

  registerTranslationMessageHandler({
    service,
    runtime: browser.runtime,
  });
});
