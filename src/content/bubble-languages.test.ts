import { describe, expect, it } from 'vitest';
import {
  AUTO_SOURCE,
  createBubbleLanguageState,
  resolvedSourceLanguage,
  swapTranslation,
  withDetectedSource,
  withSourceLanguage,
  withTargetLanguage,
} from './bubble-languages';

describe('bubble language state', () => {
  it('starts with automatic source detection and the bubble target', () => {
    expect(createBubbleLanguageState('en')).toEqual({
      source: AUTO_SOURCE,
      target: 'en',
      detectedSource: '',
    });
  });

  it('overrides the source for the current bubble without touching the target', () => {
    const state = createBubbleLanguageState('en');

    expect(withSourceLanguage(state, 'fr')).toEqual({
      source: 'fr',
      target: 'en',
      detectedSource: '',
    });
  });

  it('overrides the target without touching the source', () => {
    const state = withDetectedSource(createBubbleLanguageState('en'), 'fr');

    expect(withTargetLanguage(state, 'de')).toEqual({
      source: AUTO_SOURCE,
      target: 'de',
      detectedSource: 'fr',
    });
  });

  it('resolves the source to the detected language while source is automatic', () => {
    const state = withDetectedSource(createBubbleLanguageState('en'), 'fr');

    expect(resolvedSourceLanguage(state)).toBe('fr');
  });

  it('resolves the source to the override when one is selected', () => {
    const state = withDetectedSource(
      withSourceLanguage(createBubbleLanguageState('en'), 'de'),
      'fr',
    );

    expect(resolvedSourceLanguage(state)).toBe('de');
  });
});

describe('swapTranslation', () => {
  it('swaps an auto-detected source with the target and translates the result', () => {
    const state = withDetectedSource(createBubbleLanguageState('en'), 'fr');

    expect(swapTranslation(state, 'Hello')).toEqual({
      text: 'Hello',
      source: 'en',
      target: 'fr',
    });
  });

  it('swaps an explicit source with the target', () => {
    const state = withSourceLanguage(createBubbleLanguageState('en'), 'fr');

    expect(swapTranslation(state, 'Hello')).toEqual({
      text: 'Hello',
      source: 'en',
      target: 'fr',
    });
  });

  it('cannot swap an automatic source before a language is detected', () => {
    const state = createBubbleLanguageState('en');

    expect(swapTranslation(state, 'Hello')).toBeNull();
  });

  it('cannot swap without a translation', () => {
    const state = withDetectedSource(createBubbleLanguageState('en'), 'fr');

    expect(swapTranslation(state, '')).toBeNull();
  });
});
