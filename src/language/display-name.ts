import { getLanguage } from './catalog';
import { baseLanguageCode } from './code';

const displayNames = new Intl.DisplayNames(['en'], {
  type: 'language',
  fallback: 'code',
});

export const DEFAULT_TARGET_LANGUAGE = 'en';

/**
 * The English name for a language code. The bundled catalog is the UI source
 * of truth; Intl remains a fallback for codes the catalog does not know.
 */
export function languageDisplayName(code: string): string {
  const language = getLanguage(code);
  if (language) return language.englishName;

  const normalized = baseLanguageCode(code);
  if (!normalized) return '';
  try {
    return displayNames.of(normalized) ?? normalized;
  } catch {
    return normalized;
  }
}
