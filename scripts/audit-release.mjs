import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import {
  CHROME_PERMISSIONS,
  FIREFOX_PERMISSIONS,
  FORBIDDEN_PERMISSIONS,
  permissionSet,
  TRANSLATION_HOST,
} from './manifest-permissions.mjs';

const ROOT = process.cwd();
const OUTPUT = resolve(ROOT, '.output');
const PACKAGE = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8'));
const VERSION = PACKAGE.version;

const WXT_CONFIG = readFileSync(resolve(ROOT, 'wxt.config.ts'), 'utf8');
const FIREFOX_ID = WXT_CONFIG.match(/const EXTENSION_ID = ['"]([^'"]+)['"]/)?.[1] ?? '';
const HOMEPAGE = WXT_CONFIG.match(/homepage_url: ['"]([^'"]+)['"]/)?.[1] ?? '';
const SUPPORT_URL = `${HOMEPAGE}/issues`;
const PRIVACY_URL = `${HOMEPAGE}/blob/main/PRIVACY.md`;
const LIMITED_USE =
  'The use of information received from Google APIs will adhere to the Chrome Web Store User Data Policy, including the Limited Use requirements.';

const FIREFOX_XPI = resolve(OUTPUT, 'qriw-firefox.xpi');
const CHROME_ZIP = resolve(OUTPUT, `qriw-translate-${VERSION}-chrome.zip`);
const SOURCES_ZIP = resolve(OUTPUT, `qriw-translate-${VERSION}-sources.zip`);
const EVIDENCE = resolve(ROOT, 'store', 'release-evidence.md');

const failures = [];
const artifacts = [];

function check(condition, message) {
  if (!condition) failures.push(message);
}

function readJson(path, label) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    failures.push(`${label} could not be read: ${error.message}`);
    return null;
  }
}

function relative(path) {
  return path.replace(`${ROOT}/`, '');
}

function checkPermissions(label, manifest, expected) {
  const permissions = permissionSet(manifest);

  for (const permission of FORBIDDEN_PERMISSIONS) {
    check(!permissions.has(permission), `${label}: forbidden permission ${permission}`);
  }

  for (const permission of expected) {
    check(permissions.has(permission), `${label}: missing permission ${permission}`);
  }

  for (const permission of permissions) {
    check(expected.includes(permission), `${label}: unexpected permission ${permission}`);
  }
}

function listZip(path) {
  try {
    return execFileSync('unzip', ['-Z1', path], {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    })
      .split('\n')
      .map((entry) => entry.trim())
      .filter(Boolean);
  } catch (error) {
    failures.push(`${relative(path)} could not be listed: ${error.message}`);
    return [];
  }
}

function readZipEntry(path, entry) {
  try {
    return execFileSync('unzip', ['-p', path, entry], {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    });
  } catch (error) {
    failures.push(`${relative(path)} is missing ${entry}: ${error.message}`);
    return '';
  }
}

function readZipJson(path, entry, label) {
  const text = readZipEntry(path, entry);
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (error) {
    failures.push(`${label} is not valid JSON: ${error.message}`);
    return null;
  }
}

function normalized(text) {
  return text.replace(/\s+/g, ' ');
}

function checkPrivacySurface(label, text) {
  const surface = normalized(text);
  check(surface.includes(SUPPORT_URL), `${label}: missing support URL ${SUPPORT_URL}`);
  check(surface.includes(LIMITED_USE), `${label}: missing Chrome Limited Use statement`);
}

function pngDimensions(path) {
  if (!existsSync(path)) {
    failures.push(`missing store asset: ${relative(path)}`);
    return null;
  }

  const buffer = readFileSync(path);
  if (buffer.length < 24) {
    failures.push(`${relative(path)} is too short to be a PNG`);
    return null;
  }
  const signature = buffer.subarray(0, 8).toString('hex');
  if (signature !== '89504e470d0a1a0a') {
    failures.push(`${relative(path)} is not a PNG`);
    return null;
  }

  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

function checkPng(path, width, height) {
  const dimensions = pngDimensions(path);
  if (!dimensions) return;
  check(
    dimensions.width === width && dimensions.height === height,
    `${relative(path)} must be ${width}x${height}, got ${dimensions.width}x${dimensions.height}`,
  );
}

function sha256(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

function addArtifact(path, label) {
  if (!existsSync(path)) {
    failures.push(`missing release artifact: ${relative(path)}`);
    return;
  }

  artifacts.push({
    label,
    name: basename(path),
    path,
    size: statSync(path).size,
    hash: sha256(path),
  });
}

function gitCommit() {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: ROOT,
      encoding: 'utf8',
    }).trim();
  } catch {
    return 'unknown';
  }
}

// Built manifests
check(FIREFOX_ID !== '', 'wxt.config.ts is missing the permanent Firefox add-on ID');
check(HOMEPAGE !== '', 'wxt.config.ts is missing the homepage URL');

const firefoxManifest = readJson(
  resolve(OUTPUT, 'firefox-mv2', 'manifest.json'),
  'Firefox manifest',
);
if (firefoxManifest) {
  check(firefoxManifest.manifest_version === 2, 'Firefox manifest must be MV2');
  check(firefoxManifest.version === VERSION, `Firefox manifest version must be ${VERSION}`);
  check(firefoxManifest.homepage_url === HOMEPAGE, 'Firefox manifest homepage_url is wrong');
  check(
    firefoxManifest.browser_specific_settings?.gecko?.id === FIREFOX_ID,
    'Firefox manifest add-on ID is wrong',
  );
  check(
    firefoxManifest.browser_specific_settings?.gecko?.strict_min_version === '140.0',
    'Firefox manifest strict_min_version must be 140.0',
  );
  check(
    JSON.stringify(
      firefoxManifest.browser_specific_settings?.gecko?.data_collection_permissions?.required,
    ) === JSON.stringify(['websiteContent']),
    'Firefox data collection must be exactly ["websiteContent"]',
  );
  check(
    firefoxManifest.browser_specific_settings?.gecko?.data_collection_permissions?.optional ===
      undefined,
    'Firefox data collection must not declare optional categories',
  );
  checkPermissions('Firefox manifest', firefoxManifest, FIREFOX_PERMISSIONS);
  check(
    firefoxManifest.content_scripts?.some(
      (script) => script.matches?.includes('<all_urls>') && script.all_frames === true,
    ),
    'Firefox content script must match <all_urls> in all frames',
  );
}

const chromeManifest = readJson(resolve(OUTPUT, 'chrome-mv3', 'manifest.json'), 'Chrome manifest');
if (chromeManifest) {
  check(chromeManifest.manifest_version === 3, 'Chrome manifest must be MV3');
  check(chromeManifest.version === VERSION, `Chrome manifest version must be ${VERSION}`);
  check(chromeManifest.homepage_url === HOMEPAGE, 'Chrome manifest homepage_url is wrong');
  check(
    JSON.stringify(chromeManifest.host_permissions) === JSON.stringify([TRANSLATION_HOST]),
    `Chrome host_permissions must be exactly ["${TRANSLATION_HOST}"]`,
  );
  checkPermissions('Chrome manifest', chromeManifest, CHROME_PERMISSIONS);
  check(
    chromeManifest.background?.service_worker === 'background.js',
    'Chrome manifest must use background.js as its service worker',
  );
  check(
    chromeManifest.content_scripts?.some(
      (script) => script.matches?.includes('<all_urls>') && script.all_frames === true,
    ),
    'Chrome content script must match <all_urls> in all frames',
  );
}

// Privacy surfaces
const privacyMd = readFileSync(resolve(ROOT, 'PRIVACY.md'), 'utf8');
const privacyHtml = readFileSync(resolve(ROOT, 'public', 'privacy.html'), 'utf8');
checkPrivacySurface('PRIVACY.md', privacyMd);
checkPrivacySurface('public/privacy.html', privacyHtml);

// Store assets
const screenshots = [
  'store/assets/screenshot-01-translation-bubble.png',
  'store/assets/screenshot-02-language-picker.png',
  'store/assets/screenshot-03-toolbar-popup.png',
  'store/assets/screenshot-04-options.png',
  'store/assets/screenshot-05-rtl-dark-mode.png',
];
for (const screenshot of screenshots) checkPng(resolve(ROOT, screenshot), 1280, 800);
checkPng(resolve(ROOT, 'store/assets/chrome-promo-tile-440x280.png'), 440, 280);

// Store packet
const packetFiles = [
  'store/README.md',
  'store/amo.md',
  'store/chrome.md',
  'store/reviewer-notes.md',
  'store/runbook.md',
];
for (const file of packetFiles) {
  check(existsSync(resolve(ROOT, file)), `missing store packet file: ${file}`);
}

const amo = readFileSync(resolve(ROOT, 'store', 'amo.md'), 'utf8');
const chrome = readFileSync(resolve(ROOT, 'store', 'chrome.md'), 'utf8');
const reviewerNotes = readFileSync(resolve(ROOT, 'store', 'reviewer-notes.md'), 'utf8');

check(amo.includes(FIREFOX_ID), 'AMO copy is missing the permanent add-on ID');
check(amo.includes(VERSION), 'AMO copy is missing the release version');
check(amo.includes(PRIVACY_URL), 'AMO copy is missing the privacy-policy URL');
check(amo.includes(SUPPORT_URL), 'AMO copy is missing the support URL');
check(amo.includes('Language Support'), 'AMO copy is missing the Language Support category');
check(amo.includes('Search Tools'), 'AMO copy is missing the Search Tools category');

const summaryMatch = amo.match(/## Summary \((\d+) characters\)\s+```text\n([^\n]+)\n```/);
check(Boolean(summaryMatch), 'AMO summary block is missing or malformed');
if (summaryMatch) {
  const declaredLength = Number(summaryMatch[1]);
  const summary = summaryMatch[2];
  check(declaredLength === summary.length, 'AMO summary length label is wrong');
  check(summary.length <= 250, `AMO summary must be at most 250 characters, got ${summary.length}`);
}

check(chrome.includes('Website content'), 'Chrome copy is missing the website-content disclosure');
check(chrome.includes(LIMITED_USE), 'Chrome copy is missing the Limited Use statement');
check(chrome.includes(PRIVACY_URL), 'Chrome copy is missing the privacy-policy URL');
check(chrome.includes(SUPPORT_URL), 'Chrome copy is missing the support URL');
for (const permission of [
  'storage',
  'contextMenus',
  'activeTab',
  'clipboardWrite',
  'scripting',
  TRANSLATION_HOST,
  '<all_urls>',
]) {
  check(chrome.includes(permission), `Chrome copy is missing a justification for ${permission}`);
}

check(
  reviewerNotes.includes('does not execute remote code'),
  'Reviewer notes must state that the extension does not execute remote code',
);
check(
  reviewerNotes.includes('unofficial Google endpoint'),
  'Reviewer notes must explain the unofficial endpoint',
);
check(
  reviewerNotes.includes('pnpm install --frozen-lockfile'),
  'Reviewer notes must include the reproducible build command',
);

if (chromeManifest) {
  check(
    typeof chromeManifest.description === 'string' && chromeManifest.description.length <= 132,
    `Chrome short description must be at most 132 characters, got ${String(
      chromeManifest.description?.length,
    )}`,
  );
  check(
    typeof chromeManifest.description === 'string' && chrome.includes(chromeManifest.description),
    'Chrome copy does not contain the manifest short description',
  );
}

// Archives
addArtifact(FIREFOX_XPI, 'Firefox XPI');
addArtifact(CHROME_ZIP, 'Chrome MV3 ZIP');
addArtifact(SOURCES_ZIP, 'Firefox source archive');

if (existsSync(FIREFOX_XPI)) {
  const entries = listZip(FIREFOX_XPI);
  for (const required of [
    'manifest.json',
    'privacy.html',
    'popup.html',
    'options.html',
    'background.js',
  ]) {
    check(entries.includes(required), `Firefox XPI is missing ${required}`);
  }
  check(
    entries.some((entry) => entry.startsWith('content-scripts/') && entry.endsWith('.js')),
    'Firefox XPI is missing the content script',
  );
  check(
    !entries.some((entry) => entry.endsWith('.zip')),
    'Firefox XPI must not contain a source archive',
  );
  check(
    !entries.some(
      (entry) =>
        entry.startsWith('src/') ||
        entry.startsWith('node_modules/') ||
        entry.startsWith('store/') ||
        entry === 'package.json',
    ),
    'Firefox XPI must contain only built extension files',
  );

  const xpiManifest = readZipJson(FIREFOX_XPI, 'manifest.json', 'Firefox manifest inside the XPI');
  if (xpiManifest) {
    check(xpiManifest.version === VERSION, 'Firefox XPI manifest version is wrong');
    check(
      xpiManifest.browser_specific_settings?.gecko?.id === FIREFOX_ID,
      'Firefox XPI manifest add-on ID is wrong',
    );
    check(xpiManifest.homepage_url === HOMEPAGE, 'Firefox XPI manifest homepage_url is wrong');
  }

  const xpiPrivacy = readZipEntry(FIREFOX_XPI, 'privacy.html');
  checkPrivacySurface('Firefox XPI privacy.html', xpiPrivacy);
}

if (existsSync(CHROME_ZIP)) {
  const entries = listZip(CHROME_ZIP);
  check(entries.includes('manifest.json'), 'Chrome ZIP must have manifest.json at its root');
  for (const required of ['privacy.html', 'popup.html', 'options.html', 'background.js']) {
    check(entries.includes(required), `Chrome ZIP is missing ${required}`);
  }
  check(
    entries.some((entry) => entry.startsWith('content-scripts/') && entry.endsWith('.js')),
    'Chrome ZIP is missing the content script',
  );
  check(
    !entries.some(
      (entry) =>
        entry.startsWith('src/') ||
        entry.startsWith('node_modules/') ||
        entry.startsWith('store/') ||
        entry === 'package.json',
    ),
    'Chrome ZIP must contain only built extension files',
  );

  const zipManifest = readZipJson(CHROME_ZIP, 'manifest.json', 'Chrome manifest inside the ZIP');
  if (zipManifest) {
    check(zipManifest.manifest_version === 3, 'Chrome ZIP manifest must be MV3');
    check(zipManifest.version === VERSION, 'Chrome ZIP manifest version is wrong');
    check(zipManifest.homepage_url === HOMEPAGE, 'Chrome ZIP manifest homepage_url is wrong');
  }

  const zipPrivacy = readZipEntry(CHROME_ZIP, 'privacy.html');
  checkPrivacySurface('Chrome ZIP privacy.html', zipPrivacy);
}

if (existsSync(SOURCES_ZIP)) {
  const entries = listZip(SOURCES_ZIP);
  for (const required of [
    'package.json',
    'pnpm-lock.yaml',
    'wxt.config.ts',
    'README.md',
    'PRIVACY.md',
    'store/reviewer-notes.md',
    'entrypoints/content.ts',
    'src/translation/google-provider.ts',
  ]) {
    check(entries.includes(required), `Source archive is missing ${required}`);
  }
  check(
    !entries.some((entry) => entry.startsWith('node_modules/')),
    'Source archive must not contain node_modules',
  );
  check(
    !entries.some((entry) => entry.startsWith('.output/')),
    'Source archive must not contain build output',
  );

  const sourcePackage = readZipJson(SOURCES_ZIP, 'package.json', 'Source archive package.json');
  if (sourcePackage) {
    check(sourcePackage.version === VERSION, 'Source archive package.json version is wrong');
  }

  const sourceReadme = readZipEntry(SOURCES_ZIP, 'README.md');
  check(
    sourceReadme.includes('pnpm build:firefox'),
    'Source archive README is missing build steps',
  );
  check(
    sourceReadme.includes('pnpm package:firefox'),
    'Source archive README is missing the package command',
  );

  const sourceNotes = readZipEntry(SOURCES_ZIP, 'store/reviewer-notes.md');
  check(
    sourceNotes.includes('pnpm install --frozen-lockfile'),
    'Source archive reviewer notes are missing the reproducible install command',
  );
}

function writeEvidence(content) {
  const temporary = resolve(ROOT, 'store', 'release-evidence.tmp.md');

  try {
    writeFileSync(temporary, content);
    execFileSync('pnpm', ['exec', 'prettier', '--write', temporary], {
      cwd: ROOT,
      stdio: 'ignore',
    });
    renameSync(temporary, EVIDENCE);
  } catch (error) {
    rmSync(temporary, { force: true });
    throw error;
  }
}

// Evidence is generated only after every check passes, so a broken build cannot
// leave a passing-looking evidence file behind.
if (failures.length === 0) {
  const commit = gitCommit();
  const buildDate = new Date().toISOString().slice(0, 10);
  const artifactLines = artifacts.map(
    (artifact) =>
      `- ${artifact.label}: \`${relative(artifact.path)}\` — ${artifact.size} bytes, SHA-256 \`${artifact.hash}\``,
  );
  const evidence = `# Release evidence

Generated by \`pnpm audit:release\` on ${buildDate}.

- Version: \`${VERSION}\`
- Build date: \`${buildDate}\`
- Release commit: \`${commit}\`
- Firefox add-on ID: \`${FIREFOX_ID}\`
- Release audit: passed

The artifacts were built from the release commit above. This evidence file is committed after the
build and is excluded from the source archive, so it does not change the artifact hashes.

## Artifacts

${artifactLines.join('\n')}
`;

  try {
    writeEvidence(evidence);
    console.log(`Release evidence written to ${relative(EVIDENCE)}`);
  } catch (error) {
    failures.push(`could not write release evidence: ${error.message}`);
  }
}

if (failures.length > 0) {
  rmSync(EVIDENCE, { force: true });
  console.error('Release audit failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log('Release audit passed');
  for (const artifact of artifacts) {
    console.log(`${artifact.name}: ${artifact.size} bytes, SHA-256 ${artifact.hash}`);
  }
}
