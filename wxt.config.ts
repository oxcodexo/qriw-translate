import { defineConfig } from 'wxt';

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
              id: 'qriw-translate@qriw.dev',
              strict_min_version: '140.0',
            },
          },
        }
      : {}),
  }),
});
