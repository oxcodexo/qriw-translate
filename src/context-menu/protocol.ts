export const CONTEXT_MENU_ID = 'qriw-translate-selection';
export const CONTEXT_MENU_TITLE = 'Translate selection with Qriw';
export const CONTEXT_TRANSLATE_MESSAGE = 'qriw:translate-selection';

export interface ContextMenuTranslateMessage {
  type: typeof CONTEXT_TRANSLATE_MESSAGE;
  text: string;
}

export interface ContextMenuTranslateAck {
  ok: true;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function parseContextMenuMessage(value: unknown): ContextMenuTranslateMessage | null {
  if (!isRecord(value) || value.type !== CONTEXT_TRANSLATE_MESSAGE) return null;
  if (typeof value.text !== 'string') return null;
  return { type: CONTEXT_TRANSLATE_MESSAGE, text: value.text };
}

export function isContextMenuAck(value: unknown): value is ContextMenuTranslateAck {
  return isRecord(value) && value.ok === true;
}
