/**
 * The primary subtag of a language code, lowercased. `en-US` and `en` share
 * the base code `en`; provider detection usually returns the base code, while
 * saved settings may include a region.
 */
export function baseLanguageCode(code: string): string {
  return code.trim().toLowerCase().split('-')[0] ?? '';
}
