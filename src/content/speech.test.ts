import { describe, expect, it } from 'vitest';
import { selectVoice, type VoiceChoice } from './speech';

function voice(name: string, lang: string, isDefault = false): VoiceChoice & { name: string } {
  return { name, lang, default: isDefault };
}

describe('selectVoice', () => {
  it('prefers an exact language match', () => {
    const voices = [voice('British', 'en-GB'), voice('American', 'en-US', true)];

    expect(selectVoice(voices, 'en-GB')?.name).toBe('British');
  });

  it('matches on the base language when there is no exact voice', () => {
    const voices = [voice('American', 'en-US'), voice('French', 'fr-FR')];

    expect(selectVoice(voices, 'en-GB')?.name).toBe('American');
  });

  it('falls back to the default voice when no language matches', () => {
    const voices = [voice('American', 'en-US'), voice('French', 'fr-FR', true)];

    expect(selectVoice(voices, 'ja')?.name).toBe('French');
  });

  it('falls back to the first voice when none is marked default', () => {
    const voices = [voice('American', 'en-US'), voice('French', 'fr-FR')];

    expect(selectVoice(voices, 'ja')?.name).toBe('American');
  });

  it('returns no voice when the browser exposes none', () => {
    expect(selectVoice([], 'en')).toBeNull();
  });
});
