import { defineConfig } from 'wxt';

/**
 * Placeholder add-on ID. Replace this with a unique, stable ID you control
 * before signing with AMO. Changing it after the first submission makes AMO
 * treat the upload as a different add-on.
 */
const PLACEHOLDER_EXTENSION_ID = 'qriw-translate@qriw.dev';

export default defineConfig({
  manifest: ({ browser }) => ({
    name: 'Qriw Translate',
    description: 'Translate selected text in an in-page bubble without leaving the page.',
    action: {
      default_title: 'Qriw Translate',
    },
    icons: {
      16: 'icon/16.png',
      32: 'icon/32.png',
      48: 'icon/48.png',
      128: 'icon/128.png',
    },
    permissions: [
      'storage',
      'contextMenus',
      'activeTab',
      'clipboardWrite',
      ...(browser === 'chrome' ? ['scripting'] : []),
    ],
    host_permissions: ['https://translate.googleapis.com/*'],
    ...(browser === 'firefox'
      ? {
          browser_specific_settings: {
            gecko: {
              id: PLACEHOLDER_EXTENSION_ID,
              strict_min_version: '140.0',
              data_collection_permissions: {
                required: ['websiteContent'],
              },
            },
          },
        }
      : {}),
  }),
});
