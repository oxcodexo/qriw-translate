import { describe, expect, it } from 'vitest';
import { createSettingsRepository } from './repository';
import type { Settings, SettingsStorageArea } from './types';

const STORAGE_KEYS = {
  sync: 'qriw:settings',
  local: 'qriw:local-settings',
  syncFallback: 'qriw:settings-fallback',
  syncFallbackActive: 'qriw:settings-fallback-active',
} as const;

const SCHEMA_VERSION = 1;

const DEFAULT_SETTINGS: Settings = {
  primaryLanguage: 'en',
  selectionMode: 'icon',
  showSameLanguageIcon: false,
  excludedSites: [],
  welcomeDismissed: false,
};

class FakeStorageArea implements SettingsStorageArea {
  readonly data: Record<string, unknown> = {};
  readonly writes: Record<string, unknown>[] = [];
  failGet: Error | null = null;
  failSet: Error | null = null;

  constructor(initial: Record<string, unknown> = {}) {
    for (const [key, value] of Object.entries(initial)) {
      this.data[key] = structuredClone(value);
    }
  }

  async get(key: string): Promise<Record<string, unknown>> {
    if (this.failGet) throw this.failGet;
    return key in this.data ? { [key]: structuredClone(this.data[key]) } : {};
  }

  async set(items: Record<string, unknown>): Promise<void> {
    if (this.failSet) throw this.failSet;
    const copy = structuredClone(items);
    this.writes.push(copy);
    Object.assign(this.data, copy);
  }
}

function createStorage(
  syncValues: Record<string, unknown> = {},
  localValues: Record<string, unknown> = {},
): { sync: FakeStorageArea; local: FakeStorageArea } {
  return {
    sync: new FakeStorageArea(syncValues),
    local: new FakeStorageArea(localValues),
  };
}

function syncPayload(values: Record<string, unknown>): Record<string, unknown> {
  return {
    [STORAGE_KEYS.sync]: {
      version: SCHEMA_VERSION,
      ...values,
    },
  };
}

function localPayload(values: Record<string, unknown>): Record<string, unknown> {
  return {
    [STORAGE_KEYS.local]: {
      version: SCHEMA_VERSION,
      ...values,
    },
  };
}

function fallbackPayload(values: Record<string, unknown>): Record<string, unknown> {
  return {
    [STORAGE_KEYS.syncFallback]: {
      version: SCHEMA_VERSION,
      ...values,
    },
  };
}

describe('settings repository', () => {
  it('loads the documented defaults on first run', async () => {
    const storage = createStorage();
    const repository = createSettingsRepository(storage);

    await expect(repository.load()).resolves.toEqual(DEFAULT_SETTINGS);
    expect(storage.sync.writes).toHaveLength(0);
    expect(storage.local.writes).toHaveLength(0);
  });

  it('persists settings and reloads them in a new repository instance', async () => {
    const storage = createStorage();
    const repository = createSettingsRepository(storage);

    const saved = await repository.save({
      primaryLanguage: 'fr',
      selectionMode: 'immediate',
      showSameLanguageIcon: true,
      excludedSites: ['example.com', 'news.example'],
      welcomeDismissed: true,
    });

    const expected: Settings = {
      primaryLanguage: 'fr',
      selectionMode: 'immediate',
      showSameLanguageIcon: true,
      excludedSites: ['example.com', 'news.example'],
      welcomeDismissed: true,
    };
    expect(saved).toEqual(expected);
    await expect(createSettingsRepository(storage).load()).resolves.toEqual(expected);
  });

  it('writes the schema version with saved values', async () => {
    const storage = createStorage();
    const repository = createSettingsRepository(storage);

    await repository.save({ primaryLanguage: 'de' });

    expect(storage.sync.data[STORAGE_KEYS.sync]).toMatchObject({
      version: SCHEMA_VERSION,
      primaryLanguage: 'de',
    });
    expect(storage.local.data[STORAGE_KEYS.local]).toMatchObject({
      version: SCHEMA_VERSION,
    });
  });

  it('falls back to defaults for unknown or invalid saved values', async () => {
    const storage = createStorage(
      syncPayload({
        primaryLanguage: 'zz',
        selectionMode: 'sometimes',
        showSameLanguageIcon: 'yes',
      }),
      localPayload({
        excludedSites: 'example.com',
        welcomeDismissed: 'yes',
      }),
    );

    await expect(createSettingsRepository(storage).load()).resolves.toEqual(DEFAULT_SETTINGS);
  });

  it('keeps valid values while defaulting only the invalid ones', async () => {
    const storage = createStorage(
      syncPayload({
        primaryLanguage: 'fr',
        selectionMode: 'sometimes',
        showSameLanguageIcon: true,
      }),
      localPayload({
        excludedSites: ['example.com', 42, '  ', 'example.com'],
        welcomeDismissed: 'yes',
      }),
    );

    await expect(createSettingsRepository(storage).load()).resolves.toEqual({
      ...DEFAULT_SETTINGS,
      primaryLanguage: 'fr',
      showSameLanguageIcon: true,
      excludedSites: ['example.com'],
    });
  });

  it('falls back to defaults when the stored schema version is unknown', async () => {
    const storage = createStorage(
      {
        [STORAGE_KEYS.sync]: {
          version: SCHEMA_VERSION + 1,
          primaryLanguage: 'fr',
          selectionMode: 'immediate',
          showSameLanguageIcon: true,
        },
      },
      {
        [STORAGE_KEYS.local]: {
          version: SCHEMA_VERSION + 1,
          excludedSites: ['example.com'],
          welcomeDismissed: true,
        },
      },
    );

    await expect(createSettingsRepository(storage).load()).resolves.toEqual(DEFAULT_SETTINGS);
  });

  it('uses defaults when sync holds an unknown schema version and a fallback exists', async () => {
    const storage = createStorage(
      {
        [STORAGE_KEYS.sync]: {
          version: SCHEMA_VERSION + 1,
          primaryLanguage: 'fr',
          selectionMode: 'immediate',
          showSameLanguageIcon: true,
        },
      },
      fallbackPayload({
        primaryLanguage: 'de',
        selectionMode: 'immediate',
        showSameLanguageIcon: true,
      }),
    );

    await expect(createSettingsRepository(storage).load()).resolves.toEqual(DEFAULT_SETTINGS);
  });

  it('uses the local fallback when sync storage is empty', async () => {
    const storage = createStorage(
      {},
      fallbackPayload({
        primaryLanguage: 'de',
        selectionMode: 'immediate',
        showSameLanguageIcon: true,
      }),
    );

    await expect(createSettingsRepository(storage).load()).resolves.toMatchObject({
      primaryLanguage: 'de',
      selectionMode: 'immediate',
      showSameLanguageIcon: true,
    });
  });

  it('uses the local fallback when sync storage cannot be read', async () => {
    const storage = createStorage(
      syncPayload({
        primaryLanguage: 'fr',
        selectionMode: 'icon',
        showSameLanguageIcon: false,
      }),
      fallbackPayload({
        primaryLanguage: 'de',
        selectionMode: 'immediate',
        showSameLanguageIcon: true,
      }),
    );
    storage.sync.failGet = new Error('sync unavailable');

    const settings = await createSettingsRepository(storage).load();

    expect(settings.primaryLanguage).toBe('de');
    expect(settings.selectionMode).toBe('immediate');
    expect(settings.showSameLanguageIcon).toBe(true);
  });

  it('saves to the local fallback when sync storage cannot be written', async () => {
    const storage = createStorage();
    storage.sync.failSet = new Error('sync unavailable');
    const repository = createSettingsRepository(storage);

    await expect(repository.save({ primaryLanguage: 'de' })).resolves.toMatchObject({
      primaryLanguage: 'de',
    });
    await expect(createSettingsRepository(storage).load()).resolves.toMatchObject({
      primaryLanguage: 'de',
    });

    storage.sync.failGet = new Error('sync unavailable');
    await expect(createSettingsRepository(storage).load()).resolves.toMatchObject({
      primaryLanguage: 'de',
    });
  });

  it('prefers a newer local fallback over stale sync values', async () => {
    const storage = createStorage();
    const repository = createSettingsRepository(storage);
    await repository.save({ primaryLanguage: 'fr' });

    storage.sync.failSet = new Error('sync unavailable');
    await repository.save({ primaryLanguage: 'de' });
    storage.sync.failSet = null;

    await expect(createSettingsRepository(storage).load()).resolves.toMatchObject({
      primaryLanguage: 'de',
    });
  });

  it('returns to sync storage after a later save succeeds', async () => {
    const storage = createStorage();
    const repository = createSettingsRepository(storage);
    storage.sync.failSet = new Error('sync unavailable');
    await repository.save({ primaryLanguage: 'de' });
    expect(storage.local.data[STORAGE_KEYS.syncFallbackActive]).toBe(true);

    storage.sync.failSet = null;
    await repository.save({ primaryLanguage: 'fr' });

    expect(storage.local.data[STORAGE_KEYS.syncFallbackActive]).toBe(false);
    expect(storage.sync.data[STORAGE_KEYS.sync]).toMatchObject({ primaryLanguage: 'fr' });
  });

  it('stores excluded sites and the welcome flag locally only', async () => {
    const storage = createStorage();
    const repository = createSettingsRepository(storage);

    await repository.save({
      primaryLanguage: 'fr',
      excludedSites: ['example.com'],
      welcomeDismissed: true,
    });

    const syncWrites = storage.sync.writes.flatMap((write) => Object.keys(write));
    expect(syncWrites).not.toContain('excludedSites');
    expect(syncWrites).not.toContain('welcomeDismissed');
    expect(storage.sync.data[STORAGE_KEYS.sync]).not.toHaveProperty('excludedSites');
    expect(storage.sync.data[STORAGE_KEYS.sync]).not.toHaveProperty('welcomeDismissed');

    expect(storage.local.data[STORAGE_KEYS.local]).toMatchObject({
      excludedSites: ['example.com'],
      welcomeDismissed: true,
    });
  });

  it('keeps local-only values when saving a synced setting', async () => {
    const storage = createStorage();
    const repository = createSettingsRepository(storage);
    await repository.save({
      excludedSites: ['example.com'],
      welcomeDismissed: true,
    });

    await repository.save({ primaryLanguage: 'ja' });

    await expect(repository.load()).resolves.toMatchObject({
      primaryLanguage: 'ja',
      excludedSites: ['example.com'],
      welcomeDismissed: true,
    });
  });

  it('normalizes language codes to catalog codes when saving', async () => {
    const storage = createStorage();
    const repository = createSettingsRepository(storage);

    await repository.save({ primaryLanguage: 'fr-CA' });

    await expect(repository.load()).resolves.toMatchObject({ primaryLanguage: 'fr' });
  });

  it('resets to defaults while preserving the welcome flag', async () => {
    const storage = createStorage();
    const repository = createSettingsRepository(storage);
    await repository.save({
      primaryLanguage: 'fr',
      selectionMode: 'immediate',
      showSameLanguageIcon: true,
      excludedSites: ['example.com'],
      welcomeDismissed: true,
    });

    await expect(repository.reset()).resolves.toEqual({
      ...DEFAULT_SETTINGS,
      welcomeDismissed: true,
    });
    await expect(createSettingsRepository(storage).load()).resolves.toEqual({
      ...DEFAULT_SETTINGS,
      welcomeDismissed: true,
    });
  });

  it('accepts a supported primary language on reset', async () => {
    const storage = createStorage();
    const repository = createSettingsRepository(storage);

    const settings = await repository.reset({ primaryLanguage: 'de' });

    expect(settings).toMatchObject({
      primaryLanguage: 'de',
      selectionMode: 'icon',
      showSameLanguageIcon: false,
      excludedSites: [],
    });
  });

  it('resolves a regional browser UI language to its catalog code on reset', async () => {
    const storage = createStorage();
    const repository = createSettingsRepository(storage);

    const settings = await repository.reset({ primaryLanguage: 'fr-CA' });

    expect(settings.primaryLanguage).toBe('fr');
  });

  it('ignores an unsupported primary language on reset', async () => {
    const storage = createStorage();
    const repository = createSettingsRepository(storage);

    const settings = await repository.reset({ primaryLanguage: 'zz' });

    expect(settings.primaryLanguage).toBe('en');
  });
});
