export const SELECTION_MODES = ['icon', 'immediate', 'off'] as const;

export type SelectionMode = (typeof SELECTION_MODES)[number];

export interface Settings {
  primaryLanguage: string;
  selectionMode: SelectionMode;
  showSameLanguageIcon: boolean;
  excludedSites: string[];
  welcomeDismissed: boolean;
}

export type SettingsPatch = Partial<Settings>;

/**
 * The small storage surface the repository needs. Both browser.storage areas
 * and the in-memory test adapter satisfy it.
 */
export interface SettingsStorageArea {
  get(key: string): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
}

export interface SettingsStorage {
  sync: SettingsStorageArea;
  local: SettingsStorageArea;
}

export interface ResetSettingsOptions {
  primaryLanguage?: string;
}

export interface SettingsRepository {
  load(): Promise<Settings>;
  save(patch: SettingsPatch): Promise<Settings>;
  reset(options?: ResetSettingsOptions): Promise<Settings>;
}
