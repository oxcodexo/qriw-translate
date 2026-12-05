/** The shared cap for selections and popup text. */
export const MAX_TEXT_LENGTH = 5000;

export const TEXT_TOO_LONG_MESSAGE = 'Selection is too long (max 5,000 characters).';

export function isTextTooLong(text: string): boolean {
  return text.length > MAX_TEXT_LENGTH;
}
