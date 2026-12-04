export interface SelectionEndpoint {
  x: number;
  y: number;
}

export interface SelectionSnapshot {
  text: string;
  range: Range;
  endpoint: SelectionEndpoint;
}

const EDITABLE_SELECTOR = 'input, textarea, select';

export function isEditableElement(element: Element | null): boolean {
  return element?.matches(EDITABLE_SELECTOR) ?? false;
}

export function isEditableEvent(event: Event): boolean {
  return event.composedPath().some((node) => node instanceof Element && isEditableElement(node));
}

export function isIgnoredDocument(doc: Document): boolean {
  const contentType = doc.contentType.toLowerCase();
  if (contentType === 'application/pdf' || contentType === 'application/x-pdf') {
    return true;
  }

  const protocol = doc.defaultView?.location.protocol ?? '';
  return protocol !== 'http:' && protocol !== 'https:' && protocol !== 'file:';
}

function elementFor(node: Node): Element | null {
  return node instanceof Element ? node : node.parentElement;
}

function isBackward(selection: Selection): boolean {
  const { anchorNode, focusNode, anchorOffset, focusOffset } = selection;
  if (!anchorNode || !focusNode) return false;
  if (anchorNode === focusNode) return anchorOffset > focusOffset;
  return (anchorNode.compareDocumentPosition(focusNode) & Node.DOCUMENT_POSITION_PRECEDING) !== 0;
}

function endpointFor(range: Range, backward: boolean): SelectionEndpoint {
  const rects = Array.from(range.getClientRects()).filter(
    (rect) => rect.width > 0 || rect.height > 0,
  );
  const rect = backward ? rects[0] : rects[rects.length - 1];
  const bounds = rect ?? range.getBoundingClientRect();

  return {
    x: backward ? bounds.left : bounds.right,
    y: bounds.bottom,
  };
}

/**
 * Reads the current page selection, ignoring empty and editable-field
 * selections. The endpoint is the visual end of the selection in document
 * order, which is where the Qriw icon is anchored.
 */
export function readSelection(doc: Document): SelectionSnapshot | null {
  const selection = doc.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return null;
  if (isEditableElement(doc.activeElement)) return null;

  const text = selection.toString().trim();
  if (!text) return null;

  const range = selection.getRangeAt(0).cloneRange();
  if (elementFor(range.commonAncestorContainer)?.closest(EDITABLE_SELECTOR)) {
    return null;
  }

  const backward = isBackward(selection);
  return {
    text,
    range,
    endpoint: endpointFor(range, backward),
  };
}
