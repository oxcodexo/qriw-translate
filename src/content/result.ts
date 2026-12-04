import type { DefinitionGroup, DictionaryGroup } from '../translation/types';

export const MAX_TERMS_PER_PART_OF_SPEECH = 3;
export const MAX_DEFINITIONS_PER_PART_OF_SPEECH = 2;
export const MAX_DEFINITIONS_TOTAL = 6;

export interface DictionaryEntry {
  partOfSpeech: string;
  terms: string[];
  definitions: string[];
}

/**
 * Combines the provider's dictionary and definition groups into one compact
 * view, merging groups that share a part of speech. The spec caps alternatives
 * at three and definitions at two per part of speech, with six definitions
 * overall. Empty groups are dropped so the UI can hide the block entirely.
 */
export function buildDictionaryEntries(
  dictionary: readonly DictionaryGroup[],
  definitions: readonly DefinitionGroup[],
): DictionaryEntry[] {
  const entries: DictionaryEntry[] = [];
  const byPartOfSpeech = new Map<string, DictionaryEntry>();

  const entryFor = (partOfSpeech: string): DictionaryEntry => {
    const existing = byPartOfSpeech.get(partOfSpeech);
    if (existing) return existing;

    const entry: DictionaryEntry = { partOfSpeech, terms: [], definitions: [] };
    byPartOfSpeech.set(partOfSpeech, entry);
    entries.push(entry);
    return entry;
  };

  for (const group of dictionary) {
    if (group.terms.length === 0) continue;
    const entry = entryFor(group.partOfSpeech);
    const room = MAX_TERMS_PER_PART_OF_SPEECH - entry.terms.length;
    if (room > 0) {
      entry.terms.push(...group.terms.slice(0, room));
    }
  }

  let remainingDefinitions = MAX_DEFINITIONS_TOTAL;
  for (const group of definitions) {
    if (remainingDefinitions === 0) break;
    if (group.definitions.length === 0) continue;

    const existing = byPartOfSpeech.get(group.partOfSpeech);
    const room = Math.min(
      MAX_DEFINITIONS_PER_PART_OF_SPEECH - (existing?.definitions.length ?? 0),
      remainingDefinitions,
    );
    if (room <= 0) continue;

    const entry = entryFor(group.partOfSpeech);
    const definitionsToAdd = group.definitions.slice(0, room);
    entry.definitions.push(...definitionsToAdd);
    remainingDefinitions -= definitionsToAdd.length;
  }

  return entries.filter((entry) => entry.terms.length > 0 || entry.definitions.length > 0);
}

/**
 * Builds the Google Translate tab URL from the detected source, target, and
 * text. An unknown source falls back to automatic detection.
 */
export function googleTranslateUrl(text: string, source: string, target: string): string {
  const params = new URLSearchParams({
    sl: source || 'auto',
    tl: target,
    text,
    op: 'translate',
  });
  return `https://translate.google.com/?${params.toString()}`;
}
