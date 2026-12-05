export const GET_SELECTION_MESSAGE = 'qriw:get-selection' as const;

export interface GetSelectionMessage {
  type: typeof GET_SELECTION_MESSAGE;
}

export interface SelectionResponse {
  text: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isGetSelectionMessage(value: unknown): value is GetSelectionMessage {
  return isRecord(value) && value.type === GET_SELECTION_MESSAGE;
}

/**
 * Reads the selection text from a content-script reply. Anything else means
 * there is no usable selection, so the popup starts empty.
 */
export function parseSelectionResponse(value: unknown): string {
  if (!isRecord(value) || typeof value.text !== 'string') return '';
  return value.text.trim();
}
