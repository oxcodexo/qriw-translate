import { defineConfig } from 'wxt';

/**
 * Permanent Firefox add-on ID. AMO treats a changed ID as a different add-on,
 * so this must not change after the first submission.
 */
const EXTENSION_ID = '{07e5b2ff-40d0-4759-a7d9-08e01d022fd7}';

export default defineConfig({
  manifest: ({ browser }) => ({
    name: 'Qriw Translate',
    description: 'Translate selected text in an in-page bubble without leaving the page.',
    homepage_url: 'https://github.com/oxcodexo/qriw-translate',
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
              id: EXTENSION_ID,
              strict_min_version: '140.0',
              data_collection_permissions: {
                required: ['websiteContent'],
              },
            },
          },
        }
      : {}),
  }),
  zip: {
    excludeSources: ['store/assets/**', 'store/release-evidence.md'],
  },
});
