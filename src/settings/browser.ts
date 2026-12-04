import { browser } from 'wxt/browser';
import { createSettingsRepository } from './repository';
import type { SettingsRepository } from './types';

/**
 * The extension-side repository backed by browser storage. Sync settings have
 * a local fallback; excluded sites and the welcome flag stay in local storage.
 */
export function createBrowserSettingsRepository(): SettingsRepository {
  return createSettingsRepository({
    sync: browser.storage.sync,
    local: browser.storage.local,
  });
}
