import { TranslationError } from './errors';
import type { DefinitionGroup, DictionaryGroup, TranslationResult } from './types';

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  nbsp: '\u00a0',
  quot: '"',
};

const ENTITY_PATTERN = /&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]+);/gi;

export function decodeHtmlEntities(text: string): string {
  return text.replace(ENTITY_PATTERN, (match, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      const codePoint = Number.parseInt(entity.slice(2), 16);
      return isCodePoint(codePoint) ? String.fromCodePoint(codePoint) : match;
    }
    if (entity.startsWith('#')) {
      const codePoint = Number.parseInt(entity.slice(1), 10);
      return isCodePoint(codePoint) ? String.fromCodePoint(codePoint) : match;
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

function isCodePoint(value: number): boolean {
  return Number.isInteger(value) && value > 0 && value <= 0x10ffff;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function readTranslation(segments: unknown): string {
  if (!Array.isArray(segments)) {
    throw new TranslationError('malformed-response');
  }

  let translation = '';
  for (const segment of segments) {
    if (!Array.isArray(segment)) continue;
    const piece = asString(segment[0]);
    if (piece) translation += piece;
  }

  const decoded = decodeHtmlEntities(translation);
  if (!decoded.trim()) {
    throw new TranslationError('malformed-response');
  }
  return decoded;
}

function readRomanization(segments: unknown[]): {
  source?: string;
  target?: string;
} {
  let source: string | undefined;
  let target: string | undefined;

  for (const segment of segments) {
    if (!Array.isArray(segment)) continue;
    if (segment[0] !== null && segment[0] !== undefined) continue;

    const targetPiece = asString(segment[2]);
    const sourcePiece = asString(segment[3]);
    if (!target && targetPiece) target = decodeHtmlEntities(targetPiece);
    if (!source && sourcePiece) source = decodeHtmlEntities(sourcePiece);
  }

  return {
    ...(source ? { source } : {}),
    ...(target ? { target } : {}),
  };
}

function readDictionary(value: unknown): DictionaryGroup[] {
  if (!Array.isArray(value)) return [];

  const groups: DictionaryGroup[] = [];
  for (const raw of value) {
    if (!Array.isArray(raw)) continue;
    const partOfSpeech = asString(raw[0])?.trim();
    const rawTerms = Array.isArray(raw[1]) ? raw[1] : [];
    const terms = rawTerms
      .map((term) => asString(term)?.trim())
      .filter((term): term is string => Boolean(term));

    if (!partOfSpeech || terms.length === 0) continue;
    groups.push({
      partOfSpeech: decodeHtmlEntities(partOfSpeech),
      terms: terms.map(decodeHtmlEntities),
    });
  }
  return groups;
}

function readDefinitions(value: unknown): DefinitionGroup[] {
  if (!Array.isArray(value)) return [];

  const groups: DefinitionGroup[] = [];
  for (const raw of value) {
    if (!Array.isArray(raw)) continue;
    const partOfSpeech = asString(raw[0])?.trim();
    const rawDefinitions = Array.isArray(raw[1]) ? raw[1] : [];
    const definitions = rawDefinitions
      .map((definition) => {
        if (typeof definition === 'string') return definition;
        if (Array.isArray(definition)) return asString(definition[0]);
        return null;
      })
      .map((definition) => definition?.trim())
      .filter((definition): definition is string => Boolean(definition));

    if (!partOfSpeech || definitions.length === 0) continue;
    groups.push({
      partOfSpeech: decodeHtmlEntities(partOfSpeech),
      definitions: definitions.map(decodeHtmlEntities),
    });
  }
  return groups;
}

/**
 * Normalizes an unofficial Google response. Translation is required; every
 * other section degrades gracefully when missing or malformed.
 */
export function parseGoogleResponse(
  payload: unknown,
  fallbackDetectedSource = '',
): TranslationResult {
  if (!Array.isArray(payload)) {
    throw new TranslationError('malformed-response');
  }

  const segments = payload[0];
  const translation = readTranslation(segments);
  const romanization = readRomanization(Array.isArray(segments) ? segments : []);
  const detectedSource = asString(payload[2])?.trim() || fallbackDetectedSource;

  return {
    translation,
    detectedSource,
    dictionary: readDictionary(payload[1]),
    definitions: readDefinitions(payload[12]),
    provider: 'google',
    ...(romanization.source ? { sourceRomanization: romanization.source } : {}),
    ...(romanization.target ? { targetRomanization: romanization.target } : {}),
  };
}
