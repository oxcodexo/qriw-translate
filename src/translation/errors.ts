import { languageDisplayName } from '../language/display-name';
import { TEXT_TOO_LONG_MESSAGE } from './limits';

export const TRANSLATION_ERROR_CODES = [
  'network',
  'timeout',
  'rate-limit',
  'unsupported-language',
  'empty-text',
  'too-long',
  'malformed-response',
  'same-language',
  'unknown',
] as const;

export type TranslationErrorCode = (typeof TRANSLATION_ERROR_CODES)[number];

export interface TranslationErrorOptions {
  retryable?: boolean;
  detectedSource?: string;
}

const MESSAGES: Record<Exclude<TranslationErrorCode, 'same-language'>, string> = {
  network: "Couldn't reach the translation service. Check your connection.",
  timeout: 'The translation took too long. Try again.',
  'rate-limit': 'Google is rate-limiting Qriw. Wait a moment and try again.',
  'unsupported-language': "This language isn't supported by the current provider.",
  'empty-text': '',
  'too-long': TEXT_TOO_LONG_MESSAGE,
  'malformed-response': 'The translation service returned an unexpected response.',
  unknown: 'The translation service returned an unexpected response.',
};

export function translationErrorMessage(code: TranslationErrorCode, detectedSource = ''): string {
  if (code === 'same-language') {
    const language = languageDisplayName(detectedSource);
    return language
      ? `This text is already in ${language}.`
      : 'This text is already in the target language.';
  }
  return MESSAGES[code];
}

const DETERMINISTIC_CODES: ReadonlySet<TranslationErrorCode> = new Set([
  'empty-text',
  'same-language',
  'too-long',
]);

/**
 * Deterministic rejections cannot succeed on a manual retry: empty text stays
 * empty, an over-limit selection stays over the limit, and the same text in
 * the same language stays the same language. Provider failures can.
 */
export function canRetryTranslation(code: TranslationErrorCode): boolean {
  return !DETERMINISTIC_CODES.has(code);
}

/**
 * A translation failure with a stable code and a user-facing message. The
 * message never includes the selected text or a stack trace.
 */
export class TranslationError extends Error {
  readonly code: TranslationErrorCode;
  readonly retryable: boolean;
  readonly detectedSource?: string;

  constructor(code: TranslationErrorCode, options: TranslationErrorOptions = {}) {
    super(translationErrorMessage(code, options.detectedSource));
    this.name = 'TranslationError';
    this.code = code;
    this.retryable = options.retryable ?? false;
    if (options.detectedSource !== undefined) {
      this.detectedSource = options.detectedSource;
    }
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export function createAbortError(): DOMException {
  return new DOMException('The operation was aborted.', 'AbortError');
}

export function toTranslationError(error: unknown): TranslationError {
  if (error instanceof TranslationError) return error;
  return new TranslationError('unknown');
}
