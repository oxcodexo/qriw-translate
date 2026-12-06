export const TRANSLATION_HOST = 'https://translate.googleapis.com/*';

export const COMMON_PERMISSIONS = ['storage', 'contextMenus', 'activeTab', 'clipboardWrite'];

export const FIREFOX_PERMISSIONS = [...COMMON_PERMISSIONS, TRANSLATION_HOST];

export const CHROME_PERMISSIONS = [...COMMON_PERMISSIONS, 'scripting', TRANSLATION_HOST];

export const FORBIDDEN_PERMISSIONS = [
  'tabs',
  'webRequest',
  'webNavigation',
  'notifications',
  'offscreen',
  'unlimitedStorage',
  'downloads',
  'history',
  'bookmarks',
  'cookies',
];

export function permissionSet(manifest) {
  return new Set([
    ...(manifest.permissions ?? []),
    ...(manifest.host_permissions ?? []),
    ...(manifest.optional_permissions ?? []),
    ...(manifest.optional_host_permissions ?? []),
  ]);
}
