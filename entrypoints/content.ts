import { defineContentScript } from '#imports';
import { browser } from 'wxt/browser';
import { startContentUi } from '../src/content/app';
import { createBrowserSettingsRepository } from '../src/settings/browser';
import { createDefaultSettings } from '../src/settings/repository';
import type { Settings } from '../src/settings/types';
import { createTranslationClient } from '../src/translation/messaging';

export default defineContentScript({
  matches: ['<all_urls>'],
  allFrames: true,
  matchAboutBlank: true,
  matchOriginAsFallback: true,
  runAt: 'document_idle',
  async main() {
    const client = createTranslationClient({
      sendMessage: (message) => browser.runtime.sendMessage(message),
    });
    const repository = createBrowserSettingsRepository();

    let settings: Settings = createDefaultSettings();
    const refreshSettings = async (): Promise<void> => {
      try {
        settings = await repository.load();
      } catch {
        // Keep the last known settings if storage is temporarily unavailable.
      }
    };

    browser.storage.onChanged.addListener(() => {
      void refreshSettings();
    });
    await refreshSettings();

    startContentUi({
      client,
      getSettings: () => settings,
      saveSettings: async (patch) => {
        settings = await repository.save(patch);
        return settings;
      },
    });
  },
});
