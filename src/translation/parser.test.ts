import { describe, expect, it } from 'vitest';
import {
  ARABIC_WORD_TO_ENGLISH,
  ENGLISH_PHRASE_TO_FRENCH,
  ENGLISH_PHRASE_TO_JAPANESE,
  ENGLISH_WORD_TO_ARABIC,
} from './fixtures';
import { parseGoogleResponse } from './parser';

describe('parseGoogleResponse', () => {
  it('concatenates translation segments and reads the detected source', () => {
    const result = parseGoogleResponse([
      [
        ['Hello ', 'Hola ', null, null, 10],
        ['world', 'mundo', null, null, 10],
      ],
      null,
      'es',
    ]);

    expect(result).toMatchObject({
      translation: 'Hello world',
      detectedSource: 'es',
      provider: 'google',
    });
  });

  it('returns translation-only results when dictionary and definitions are absent', () => {
    const result = parseGoogleResponse(ENGLISH_PHRASE_TO_FRENCH);

    expect(result.translation).toBe('Le renard brun rapide saute par-dessus le chien paresseux.');
    expect(result.detectedSource).toBe('en');
    expect(result.dictionary).toEqual([]);
    expect(result.definitions).toEqual([]);
  });

  it('reads dictionary groups and definitions for a single word', () => {
    const result = parseGoogleResponse(ENGLISH_WORD_TO_ARABIC);

    expect(result.translation).toBe('مرحبًا');
    expect(result.detectedSource).toBe('en');
    expect(result.dictionary).toEqual([
      {
        partOfSpeech: 'interjection',
        terms: ['مرحبا!', 'أهلا!', 'آلو!', 'هاى هتاف للفت الانتباه!'],
      },
    ]);
    expect(result.definitions).toEqual([
      {
        partOfSpeech: 'exclamation',
        definitions: ['used as a greeting or to begin a phone conversation.'],
      },
      {
        partOfSpeech: 'noun',
        definitions: ['an utterance of “hello”; a greeting.'],
      },
      {
        partOfSpeech: 'verb',
        definitions: ['say or shout “hello”; greet someone.'],
      },
    ]);
  });

  it('reads source romanization from the null-leading segment', () => {
    const result = parseGoogleResponse(ARABIC_WORD_TO_ENGLISH);

    expect(result.translation).toBe('Welcome');
    expect(result.detectedSource).toBe('ar');
    expect(result.sourceRomanization).toBe('marhaban');
    expect(result.targetRomanization).toBeUndefined();
  });

  it('reads target romanization from the null-leading segment', () => {
    const result = parseGoogleResponse(ENGLISH_PHRASE_TO_JAPANESE);

    expect(result.translation).toBe('こんにちは世界');
    expect(result.detectedSource).toBe('en');
    expect(result.targetRomanization).toBe("Kon'nichiwa sekai");
    expect(result.sourceRomanization).toBeUndefined();
  });

  it('skips empty segments while concatenating the rest', () => {
    const result = parseGoogleResponse([
      [
        ['Hello', 'Hola', null, null, 10],
        ['', '', null, null, 10],
        [' world', ' mundo', null, null, 10],
      ],
      null,
      'es',
    ]);

    expect(result.translation).toBe('Hello world');
  });

  it('decodes HTML entities in translation, dictionary, and definitions', () => {
    const result = parseGoogleResponse([
      [['&quot;Hola&quot; &amp; adiós &#39;amigo&#x27;', 'Hello', null, null, 10]],
      [['noun', ['&quot;hola&quot;', 'amigo &amp; amiga'], [], 'hello', 1]],
      'en',
      null,
      null,
      null,
      1,
      [],
      [['en'], null, [1], ['en']],
      null,
      null,
      null,
      [['noun', [['a greeting &amp; salutation', 'id']], 'hello', 1]],
    ]);

    expect(result.translation).toBe(`"Hola" & adiós 'amigo'`);
    expect(result.dictionary).toEqual([
      { partOfSpeech: 'noun', terms: ['"hola"', 'amigo & amiga'] },
    ]);
    expect(result.definitions).toEqual([
      { partOfSpeech: 'noun', definitions: ['a greeting & salutation'] },
    ]);
  });

  it('throws a malformed-response error when there is no translation text', () => {
    expect(() => parseGoogleResponse([[], null, 'en'])).toThrowError(
      'The translation service returned an unexpected response.',
    );
    expect(() => parseGoogleResponse([[['', 'Hello', null, null, 10]], null, 'en'])).toThrowError(
      'The translation service returned an unexpected response.',
    );
    expect(() => parseGoogleResponse({ not: 'an array' })).toThrowError(
      'The translation service returned an unexpected response.',
    );
  });

  it('degrades gracefully when optional sections are missing or malformed', () => {
    const result = parseGoogleResponse([
      [['Hola', 'Hello', null, null, 10], 'not a segment', [null, null, 42, false]],
      'not a dictionary',
      null,
      null,
      null,
      null,
      1,
      [],
      [['en'], null, [1], ['en']],
      null,
      null,
      null,
      'not definitions',
    ]);

    expect(result.translation).toBe('Hola');
    expect(result.detectedSource).toBe('');
    expect(result.dictionary).toEqual([]);
    expect(result.definitions).toEqual([]);
    expect(result.sourceRomanization).toBeUndefined();
    expect(result.targetRomanization).toBeUndefined();
  });

  it('falls back to the request source when detection is missing', () => {
    const result = parseGoogleResponse([[['Hola', 'Hello', null, null, 10]]], 'es');

    expect(result.detectedSource).toBe('es');
  });
});
