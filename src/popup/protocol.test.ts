import { describe, expect, it } from 'vitest';
import { GET_SELECTION_MESSAGE, isGetSelectionMessage, parseSelectionResponse } from './protocol';

describe('isGetSelectionMessage', () => {
  it('accepts the popup selection request', () => {
    expect(isGetSelectionMessage({ type: GET_SELECTION_MESSAGE })).toBe(true);
  });

  it('rejects unrelated messages and malformed values', () => {
    expect(isGetSelectionMessage({ type: 'qriw:translate-selection', text: 'Hola' })).toBe(false);
    expect(isGetSelectionMessage({ type: 42 })).toBe(false);
    expect(isGetSelectionMessage(null)).toBe(false);
    expect(isGetSelectionMessage('qriw:get-selection')).toBe(false);
  });
});

describe('parseSelectionResponse', () => {
  it('trims the selected text', () => {
    expect(parseSelectionResponse({ text: '  Bonjour  ' })).toBe('Bonjour');
  });

  it('returns empty text for malformed replies', () => {
    expect(parseSelectionResponse({ text: 42 })).toBe('');
    expect(parseSelectionResponse({})).toBe('');
    expect(parseSelectionResponse(null)).toBe('');
    expect(parseSelectionResponse(undefined)).toBe('');
  });
});
