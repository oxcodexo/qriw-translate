import { baseLanguageCode } from '../language/code';

export interface VoiceChoice {
  lang: string;
  default: boolean;
}

/**
 * Picks the best available voice for a language: an exact match first, then a
 * voice sharing the base language, then the browser's default voice. Returns
 * null when the browser exposes no voices, which hides the listen controls.
 */
export function selectVoice<T extends VoiceChoice>(
  voices: readonly T[],
  language: string,
): T | null {
  if (voices.length === 0) return null;

  const normalized = language.trim().toLowerCase();
  if (normalized) {
    const exact = voices.find((voice) => voice.lang.toLowerCase() === normalized);
    if (exact) return exact;

    const base = baseLanguageCode(normalized);
    const baseMatch = voices.find((voice) => baseLanguageCode(voice.lang) === base);
    if (baseMatch) return baseMatch;
  }

  return voices.find((voice) => voice.default) ?? voices[0] ?? null;
}
