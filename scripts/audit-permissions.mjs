import { readFile } from 'node:fs/promises';

const TRANSLATION_HOST = 'https://translate.googleapis.com/*';

const FORBIDDEN_PERMISSIONS = [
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

const COMMON_PERMISSIONS = ['storage', 'contextMenus', 'activeTab', 'clipboardWrite'];

const TARGETS = [
  {
    name: 'Firefox MV2',
    manifestPath: '.output/firefox-mv2/manifest.json',
    required: COMMON_PERMISSIONS,
    requiresDataCollection: true,
  },
  {
    name: 'Chrome MV3',
    manifestPath: '.output/chrome-mv3/manifest.json',
    required: [...COMMON_PERMISSIONS, 'scripting'],
    requiresDataCollection: false,
  },
];

async function readManifest(path) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch (error) {
    throw new Error(`Could not read ${path}. Run \`pnpm build\` first.`, { cause: error });
  }
}

function normalizedPermissions(manifest) {
  return new Set([
    ...(manifest.permissions ?? []),
    ...(manifest.host_permissions ?? []),
    ...(manifest.optional_permissions ?? []),
    ...(manifest.optional_host_permissions ?? []),
  ]);
}

function declaredDataCollection(manifest) {
  return manifest.browser_specific_settings?.gecko?.data_collection_permissions;
}

function auditTarget({ name, manifestPath, required, requiresDataCollection }, manifest) {
  const permissions = normalizedPermissions(manifest);
  const errors = [];

  for (const permission of FORBIDDEN_PERMISSIONS) {
    if (permissions.has(permission)) errors.push(`forbidden permission: ${permission}`);
  }

  for (const permission of required) {
    if (!permissions.has(permission)) errors.push(`missing permission: ${permission}`);
  }

  if (!permissions.has(TRANSLATION_HOST)) {
    errors.push(`missing host permission: ${TRANSLATION_HOST}`);
  }

  const allowed = new Set([...required, TRANSLATION_HOST]);
  for (const permission of permissions) {
    if (!allowed.has(permission)) errors.push(`unexpected permission: ${permission}`);
  }

  if (requiresDataCollection) {
    const declared = declaredDataCollection(manifest);
    const requiredData = declared?.required;
    if (
      !Array.isArray(requiredData) ||
      requiredData.length !== 1 ||
      requiredData[0] !== 'websiteContent'
    ) {
      errors.push('expected data_collection_permissions.required to be exactly ["websiteContent"]');
    }

    const optionalData = declared?.optional;
    if (optionalData !== undefined && (!Array.isArray(optionalData) || optionalData.length > 0)) {
      errors.push(
        `unexpected optional data-collection categories: ${
          Array.isArray(optionalData) ? optionalData.join(', ') : String(optionalData)
        }`,
      );
    }
  }

  if (errors.length > 0) {
    throw new Error(`${name} (${manifestPath}) failed the audit:\n- ${errors.join('\n- ')}`);
  }

  console.log(`${name}: permission audit passed`);
}

for (const target of TARGETS) {
  auditTarget(target, await readManifest(target.manifestPath));
}
