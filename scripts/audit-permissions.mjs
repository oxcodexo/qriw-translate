import { readFile } from 'node:fs/promises';
import {
  CHROME_PERMISSIONS,
  FIREFOX_PERMISSIONS,
  FORBIDDEN_PERMISSIONS,
  permissionSet,
} from './manifest-permissions.mjs';

const TARGETS = [
  {
    name: 'Firefox MV2',
    manifestPath: '.output/firefox-mv2/manifest.json',
    expected: FIREFOX_PERMISSIONS,
    requiresDataCollection: true,
  },
  {
    name: 'Chrome MV3',
    manifestPath: '.output/chrome-mv3/manifest.json',
    expected: CHROME_PERMISSIONS,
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

function declaredDataCollection(manifest) {
  return manifest.browser_specific_settings?.gecko?.data_collection_permissions;
}

function auditTarget({ name, manifestPath, expected, requiresDataCollection }, manifest) {
  const permissions = permissionSet(manifest);
  const errors = [];

  for (const permission of FORBIDDEN_PERMISSIONS) {
    if (permissions.has(permission)) errors.push(`forbidden permission: ${permission}`);
  }

  for (const permission of expected) {
    if (!permissions.has(permission)) errors.push(`missing permission: ${permission}`);
  }

  for (const permission of permissions) {
    if (!expected.includes(permission)) errors.push(`unexpected permission: ${permission}`);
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
