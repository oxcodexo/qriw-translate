import { describe, expect, it } from 'vitest';
import { getLanguage, LANGUAGES, normalizeLanguageCode, searchLanguages } from './catalog';

describe('language catalog', () => {
  it('has a unique code for every language', () => {
    const codes = LANGUAGES.map((language) => language.code.toLowerCase());
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('gives every language an English name, native name, and at least one script', () => {
    for (const language of LANGUAGES) {
      expect(language.englishName.trim()).not.toBe('');
      expect(language.nativeName.trim()).not.toBe('');
      expect(language.scripts.length).toBeGreaterThan(0);
    }
  });

  it('marks the RTL languages and leaves the others LTR', () => {
    for (const code of ['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']) {
      expect(getLanguage(code)?.rtl).toBe(true);
    }
    for (const code of ['en', 'fr', 'de', 'es', 'ru', 'hi', 'ja', 'zh-CN', 'ko']) {
      expect(getLanguage(code)?.rtl).toBe(false);
    }
  });

  it('has script data for representative languages', () => {
    expect(getLanguage('en')?.scripts).toContain('Latn');
    expect(getLanguage('ru')?.scripts).toContain('Cyrl');
    expect(getLanguage('ar')?.scripts).toContain('Arab');
    expect(getLanguage('hi')?.scripts).toContain('Deva');
    expect(getLanguage('ja')?.scripts).toEqual(expect.arrayContaining(['Hani', 'Kana']));
    expect(getLanguage('ko')?.scripts).toContain('Hang');
    expect(getLanguage('zh-CN')?.scripts).toContain('Hani');
  });

  it('searches English and native names', () => {
    expect(searchLanguages('french').map((language) => language.code)).toEqual(['fr']);
    expect(searchLanguages('français').map((language) => language.code)).toEqual(['fr']);
    expect(searchLanguages('espanol').map((language) => language.code)).toContain('es');
    expect(searchLanguages('العربية').map((language) => language.code)).toEqual(['ar']);
  });

  it('does not match language codes', () => {
    expect(searchLanguages('tl')).toEqual([]);
  });

  it('returns every language for an empty query', () => {
    expect(searchLanguages('   ')).toEqual(LANGUAGES);
  });

  it('normalizes common codes to the catalog codes', () => {
    expect(normalizeLanguageCode('iw')).toBe('he');
    expect(normalizeLanguageCode('en-US')).toBe('en');
    expect(normalizeLanguageCode('FR')).toBe('fr');
    expect(normalizeLanguageCode('zh-Hant')).toBe('zh-TW');
    expect(normalizeLanguageCode('zz')).toBeNull();
  });
});
