import { normalizeLanguageCode } from '../language/catalog';
import { DEFAULT_TARGET_LANGUAGE } from '../language/display-name';
import {
  SELECTION_MODES,
  type ResetSettingsOptions,
  type SelectionMode,
  type Settings,
  type SettingsPatch,
  type SettingsRepository,
  type SettingsStorage,
  type SettingsStorageArea,
} from './types';

/** Bump when the stored shape changes; older payloads fall back to defaults. */
export const SETTINGS_VERSION = 1;

export const SETTINGS_STORAGE_KEYS = {
  sync: 'qriw:settings',
  local: 'qriw:local-settings',
  syncFallback: 'qriw:settings-fallback',
  syncFallbackActive: 'qriw:settings-fallback-active',
} as const;

type SyncSettings = Pick<Settings, 'primaryLanguage' | 'selectionMode' | 'showSameLanguageIcon'>;

type LocalSettings = Pick<Settings, 'excludedSites' | 'welcomeDismissed'>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeExcludedSites(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;

  const seen = new Set<string>();
  const sites: string[] = [];
  for (const entry of value) {
    if (typeof entry !== 'string') continue;
    const site = entry.trim();
    if (!site || seen.has(site)) continue;
    seen.add(site);
    sites.push(site);
  }
  return sites;
}

function readSyncPayload(raw: unknown): Partial<SyncSettings> | null {
  if (!isRecord(raw) || raw.version !== SETTINGS_VERSION) return null;

  const values: Partial<SyncSettings> = {};
  if (typeof raw.primaryLanguage === 'string') {
    const code = normalizeLanguageCode(raw.primaryLanguage);
    if (code) values.primaryLanguage = code;
  }
  if (
    typeof raw.selectionMode === 'string' &&
    SELECTION_MODES.includes(raw.selectionMode as SelectionMode)
  ) {
    values.selectionMode = raw.selectionMode as SelectionMode;
  }
  if (typeof raw.showSameLanguageIcon === 'boolean') {
    values.showSameLanguageIcon = raw.showSameLanguageIcon;
  }
  return values;
}

function readLocalPayload(raw: unknown): Partial<LocalSettings> | null {
  if (!isRecord(raw) || raw.version !== SETTINGS_VERSION) return null;

  const values: Partial<LocalSettings> = {};
  const excludedSites = sanitizeExcludedSites(raw.excludedSites);
  if (excludedSites) values.excludedSites = excludedSites;
  if (typeof raw.welcomeDismissed === 'boolean') {
    values.welcomeDismissed = raw.welcomeDismissed;
  }
  return values;
}

export function createDefaultSettings(): Settings {
  return {
    primaryLanguage: DEFAULT_TARGET_LANGUAGE,
    selectionMode: 'icon',
    showSameLanguageIcon: false,
    excludedSites: [],
    welcomeDismissed: false,
  };
}

function normalizeSettings(values: Settings): Settings {
  const primaryLanguage = normalizeLanguageCode(values.primaryLanguage) ?? DEFAULT_TARGET_LANGUAGE;
  const selectionMode = SELECTION_MODES.includes(values.selectionMode)
    ? values.selectionMode
    : 'icon';

  return {
    primaryLanguage,
    selectionMode,
    showSameLanguageIcon: values.showSameLanguageIcon === true,
    excludedSites: sanitizeExcludedSites(values.excludedSites) ?? [],
    welcomeDismissed: values.welcomeDismissed === true,
  };
}

async function readValue(area: SettingsStorageArea, key: string): Promise<unknown> {
  const values = await area.get(key);
  return values[key];
}

type ReadOutcome<T> =
  | { status: 'value'; value: T }
  | { status: 'missing' }
  | { status: 'invalid' }
  | { status: 'error' };

async function readParsed<T>(
  area: SettingsStorageArea,
  key: string,
  parse: (raw: unknown) => T | null,
): Promise<ReadOutcome<T>> {
  let raw: unknown;
  try {
    raw = await readValue(area, key);
  } catch {
    return { status: 'error' };
  }

  if (raw === undefined) return { status: 'missing' };

  try {
    const value = parse(raw);
    return value === null ? { status: 'invalid' } : { status: 'value', value };
  } catch {
    return { status: 'invalid' };
  }
}

export function createSettingsRepository(storage: SettingsStorage): SettingsRepository {
  async function readSyncValues(): Promise<ReadOutcome<Partial<SyncSettings>>> {
    return readParsed(storage.sync, SETTINGS_STORAGE_KEYS.sync, readSyncPayload);
  }

  async function readFallbackValues(): Promise<ReadOutcome<Partial<SyncSettings>>> {
    return readParsed(storage.local, SETTINGS_STORAGE_KEYS.syncFallback, readSyncPayload);
  }

  async function readFallbackActive(): Promise<boolean> {
    const outcome = await readParsed(
      storage.local,
      SETTINGS_STORAGE_KEYS.syncFallbackActive,
      (raw) => raw === true,
    );
    return outcome.status === 'value' && outcome.value;
  }

  async function readSyncSettings(preferFallback: boolean): Promise<Partial<SyncSettings>> {
    if (!preferFallback) {
      const sync = await readSyncValues();
      if (sync.status === 'value') return sync.value;
      // A missing sync area usually means sync is unavailable; an invalid
      // payload means the schema is unknown and must fall back to defaults.
      if (sync.status === 'invalid') return {};

      const fallback = await readFallbackValues();
      return fallback.status === 'value' ? fallback.value : {};
    }

    const fallback = await readFallbackValues();
    if (fallback.status === 'value') return fallback.value;

    const sync = await readSyncValues();
    return sync.status === 'value' ? sync.value : {};
  }

  async function readLocalSettings(): Promise<Partial<LocalSettings>> {
    const outcome = await readParsed(storage.local, SETTINGS_STORAGE_KEYS.local, readLocalPayload);
    return outcome.status === 'value' ? outcome.value : {};
  }

  async function load(): Promise<Settings> {
    const [preferFallback, localValues] = await Promise.all([
      readFallbackActive(),
      readLocalSettings(),
    ]);
    const syncValues = await readSyncSettings(preferFallback);

    return normalizeSettings({
      ...createDefaultSettings(),
      ...syncValues,
      ...localValues,
    });
  }

  async function persist(settings: Settings): Promise<void> {
    const syncPayload = {
      version: SETTINGS_VERSION,
      primaryLanguage: settings.primaryLanguage,
      selectionMode: settings.selectionMode,
      showSameLanguageIcon: settings.showSameLanguageIcon,
    };
    const localPayload = {
      version: SETTINGS_VERSION,
      excludedSites: settings.excludedSites,
      welcomeDismissed: settings.welcomeDismissed,
    };

    await storage.local.set({
      [SETTINGS_STORAGE_KEYS.local]: localPayload,
    });

    let fallbackSaved = false;
    try {
      await storage.local.set({
        [SETTINGS_STORAGE_KEYS.syncFallback]: syncPayload,
        [SETTINGS_STORAGE_KEYS.syncFallbackActive]: true,
      });
      fallbackSaved = true;
    } catch {
      // Sync may still work; do not fail the save because the mirror failed.
    }

    try {
      await storage.sync.set({
        [SETTINGS_STORAGE_KEYS.sync]: syncPayload,
      });
      try {
        await storage.local.set({
          [SETTINGS_STORAGE_KEYS.syncFallbackActive]: false,
        });
      } catch {
        // The mirror already holds the same values as sync.
      }
    } catch (error) {
      if (!fallbackSaved) throw error;
    }
  }

  async function save(patch: SettingsPatch): Promise<Settings> {
    const current = await load();
    const next = normalizeSettings({ ...current, ...patch });
    await persist(next);
    return next;
  }

  async function reset(options: ResetSettingsOptions = {}): Promise<Settings> {
    const current = await load();
    const requested = options.primaryLanguage;
    const primaryLanguage =
      (requested ? normalizeLanguageCode(requested) : null) ?? DEFAULT_TARGET_LANGUAGE;

    const next = normalizeSettings({
      ...createDefaultSettings(),
      primaryLanguage,
      welcomeDismissed: current.welcomeDismissed,
    });
    await persist(next);
    return next;
  }

  return { load, save, reset };
}
