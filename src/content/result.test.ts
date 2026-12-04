import { describe, expect, it } from 'vitest';
import type { DefinitionGroup, DictionaryGroup } from '../translation/types';
import { buildDictionaryEntries, googleTranslateUrl } from './result';

describe('buildDictionaryEntries', () => {
  it('caps alternatives at three per part of speech', () => {
    const dictionary: DictionaryGroup[] = [
      { partOfSpeech: 'interjection', terms: ['مرحبا!', 'أهلا!', 'آلو!', 'هاى'] },
    ];

    expect(buildDictionaryEntries(dictionary, [])).toEqual([
      {
        partOfSpeech: 'interjection',
        terms: ['مرحبا!', 'أهلا!', 'آلو!'],
        definitions: [],
      },
    ]);
  });

  it('caps definitions at two per part of speech and six in total', () => {
    const definitions: DefinitionGroup[] = [
      { partOfSpeech: 'noun', definitions: ['one', 'two', 'three'] },
      { partOfSpeech: 'verb', definitions: ['four', 'five', 'six'] },
      { partOfSpeech: 'adjective', definitions: ['seven', 'eight', 'nine'] },
      { partOfSpeech: 'adverb', definitions: ['ten', 'eleven', 'twelve'] },
    ];

    expect(buildDictionaryEntries([], definitions)).toEqual([
      { partOfSpeech: 'noun', terms: [], definitions: ['one', 'two'] },
      { partOfSpeech: 'verb', terms: [], definitions: ['four', 'five'] },
      { partOfSpeech: 'adjective', terms: [], definitions: ['seven', 'eight'] },
    ]);
  });

  it('merges dictionary and definition groups with the same part of speech', () => {
    const dictionary: DictionaryGroup[] = [{ partOfSpeech: 'noun', terms: ['hello'] }];
    const definitions: DefinitionGroup[] = [
      { partOfSpeech: 'noun', definitions: ['a greeting'] },
      { partOfSpeech: 'verb', definitions: ['to greet'] },
    ];

    expect(buildDictionaryEntries(dictionary, definitions)).toEqual([
      { partOfSpeech: 'noun', terms: ['hello'], definitions: ['a greeting'] },
      { partOfSpeech: 'verb', terms: [], definitions: ['to greet'] },
    ]);
  });

  it('caps definitions per part of speech across duplicate groups', () => {
    const definitions: DefinitionGroup[] = [
      { partOfSpeech: 'noun', definitions: ['one', 'two'] },
      { partOfSpeech: 'noun', definitions: ['three', 'four'] },
    ];

    expect(buildDictionaryEntries([], definitions)).toEqual([
      { partOfSpeech: 'noun', terms: [], definitions: ['one', 'two'] },
    ]);
  });

  it('caps alternatives per part of speech across duplicate groups', () => {
    const dictionary: DictionaryGroup[] = [
      { partOfSpeech: 'noun', terms: ['one', 'two'] },
      { partOfSpeech: 'noun', terms: ['three', 'four'] },
    ];

    expect(buildDictionaryEntries(dictionary, [])).toEqual([
      { partOfSpeech: 'noun', terms: ['one', 'two', 'three'], definitions: [] },
    ]);
  });

  it('returns no entries when the provider returns no dictionary data', () => {
    expect(buildDictionaryEntries([], [])).toEqual([]);
  });
});

describe('googleTranslateUrl', () => {
  it('encodes the text and carries the detected source and target', () => {
    expect(googleTranslateUrl('Hello & goodbye?', 'en', 'fr')).toBe(
      'https://translate.google.com/?sl=en&tl=fr&text=Hello+%26+goodbye%3F&op=translate',
    );
  });

  it('uses automatic source detection when none was detected', () => {
    expect(googleTranslateUrl('مرحبا', '', 'en')).toBe(
      'https://translate.google.com/?sl=auto&tl=en&text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7&op=translate',
    );
  });
});
