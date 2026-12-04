import { baseLanguageCode } from './code';

const displayNames = new Intl.DisplayNames(['en'], {
  type: 'language',
  fallback: 'code',
});

export const DEFAULT_TARGET_LANGUAGE = 'en';

/**
 * The English name for a language code. The bundled language catalog will
 * become the UI source of truth; this helper keeps provider messages readable
 * until it exists.
 */
export function languageDisplayName(code: string): string {
  const normalized = baseLanguageCode(code);
  if (!normalized) return '';
  try {
    return displayNames.of(normalized) ?? normalized;
  } catch {
    return normalized;
  }
}
