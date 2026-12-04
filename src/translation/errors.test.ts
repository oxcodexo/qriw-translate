import { describe, expect, it } from 'vitest';
import { canRetryTranslation, translationErrorMessage } from './errors';

describe('translation error presentation', () => {
  it('offers a manual retry for provider failures', () => {
    expect(canRetryTranslation('network')).toBe(true);
    expect(canRetryTranslation('timeout')).toBe(true);
    expect(canRetryTranslation('rate-limit')).toBe(true);
    expect(canRetryTranslation('unsupported-language')).toBe(true);
    expect(canRetryTranslation('malformed-response')).toBe(true);
    expect(canRetryTranslation('unknown')).toBe(true);
  });

  it('does not offer a retry for deterministic rejections', () => {
    expect(canRetryTranslation('empty-text')).toBe(false);
    expect(canRetryTranslation('too-long')).toBe(false);
    expect(canRetryTranslation('same-language')).toBe(false);
  });

  it('names the detected language in the same-language message', () => {
    expect(translationErrorMessage('same-language', 'fr')).toBe('This text is already in French.');
    expect(translationErrorMessage('same-language')).toBe(
      'This text is already in the target language.',
    );
  });
});
