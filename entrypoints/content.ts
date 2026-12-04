import { defineContentScript } from '#imports';
import { browser } from 'wxt/browser';
import { startContentUi } from '../src/content/app';
import { createBrowserSettingsRepository } from '../src/settings/browser';
import { createTranslationClient } from '../src/translation/messaging';

export default defineContentScript({
  matches: ['<all_urls>'],
  allFrames: true,
  matchAboutBlank: true,
  matchOriginAsFallback: true,
  runAt: 'document_idle',
  main() {
    const client = createTranslationClient({
      sendMessage: (message) => browser.runtime.sendMessage(message),
    });
    const settings = createBrowserSettingsRepository();

    startContentUi({
      client,
      resolveTargetLanguage: async () => (await settings.load()).primaryLanguage,
    });
  },
});
