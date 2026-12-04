import { isSupportedLanguage, normalizeLanguageCode } from '../language/catalog';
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

interface SyncSettings {
  primaryLanguage: string;
  selectionMode: SelectionMode;
  showSameLanguageIcon: boolean;
}

interface LocalSettings {
  excludedSites: string[];
  welcomeDismissed: boolean;
}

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

function defaultSettings(): Settings {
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

export function createSettingsRepository(storage: SettingsStorage): SettingsRepository {
  async function readSyncValues(): Promise<Partial<SyncSettings> | null> {
    try {
      return readSyncPayload(await readValue(storage.sync, SETTINGS_STORAGE_KEYS.sync));
    } catch {
      return null;
    }
  }

  async function readFallbackValues(): Promise<Partial<SyncSettings> | null> {
    try {
      return readSyncPayload(await readValue(storage.local, SETTINGS_STORAGE_KEYS.syncFallback));
    } catch {
      return null;
    }
  }

  async function readFallbackActive(): Promise<boolean> {
    try {
      return (await readValue(storage.local, SETTINGS_STORAGE_KEYS.syncFallbackActive)) === true;
    } catch {
      return false;
    }
  }

  async function readSyncSettings(preferFallback: boolean): Promise<Partial<SyncSettings>> {
    if (preferFallback) {
      const fallback = await readFallbackValues();
      if (fallback) return fallback;
      return (await readSyncValues()) ?? {};
    }

    const sync = await readSyncValues();
    if (sync) return sync;
    return (await readFallbackValues()) ?? {};
  }

  async function readLocalSettings(): Promise<Partial<LocalSettings>> {
    try {
      return readLocalPayload(await readValue(storage.local, SETTINGS_STORAGE_KEYS.local)) ?? {};
    } catch {
      return {};
    }
  }

  async function load(): Promise<Settings> {
    const [preferFallback, localValues] = await Promise.all([
      readFallbackActive(),
      readLocalSettings(),
    ]);
    const syncValues = await readSyncSettings(preferFallback);

    return normalizeSettings({
      ...defaultSettings(),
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
      requested && isSupportedLanguage(requested)
        ? (normalizeLanguageCode(requested) ?? DEFAULT_TARGET_LANGUAGE)
        : DEFAULT_TARGET_LANGUAGE;

    const next = normalizeSettings({
      ...defaultSettings(),
      primaryLanguage,
      welcomeDismissed: current.welcomeDismissed,
    });
    await persist(next);
    return next;
  }

  return { load, save, reset };
}
