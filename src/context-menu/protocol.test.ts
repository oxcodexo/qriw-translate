import { describe, expect, it } from 'vitest';
import { CONTEXT_TRANSLATE_MESSAGE, isContextMenuAck, parseContextMenuMessage } from './protocol';

describe('parseContextMenuMessage', () => {
  it('accepts a context translation message with text', () => {
    expect(parseContextMenuMessage({ type: CONTEXT_TRANSLATE_MESSAGE, text: 'Bonjour' })).toEqual({
      type: CONTEXT_TRANSLATE_MESSAGE,
      text: 'Bonjour',
    });
  });

  it('rejects malformed or unrelated messages', () => {
    expect(parseContextMenuMessage(null)).toBeNull();
    expect(parseContextMenuMessage('Bonjour')).toBeNull();
    expect(parseContextMenuMessage({ type: 'qriw:translate', text: 'Bonjour' })).toBeNull();
    expect(parseContextMenuMessage({ type: CONTEXT_TRANSLATE_MESSAGE })).toBeNull();
    expect(parseContextMenuMessage({ type: CONTEXT_TRANSLATE_MESSAGE, text: 42 })).toBeNull();
  });
});

describe('isContextMenuAck', () => {
  it('only accepts the explicit success response', () => {
    expect(isContextMenuAck({ ok: true })).toBe(true);
    expect(isContextMenuAck({ ok: false })).toBe(false);
    expect(isContextMenuAck(undefined)).toBe(false);
    expect(isContextMenuAck('ok')).toBe(false);
  });
});
