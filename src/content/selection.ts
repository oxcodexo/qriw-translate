export interface SelectionEndpoint {
  x: number;
  y: number;
  above: boolean;
  rtl: boolean;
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
  return !['http:', 'https:', 'file:', 'about:', 'data:', 'blob:'].includes(protocol);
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

function isRtlNode(node: Node): boolean {
  const element = elementFor(node);
  if (!element) return false;
  return element.ownerDocument.defaultView?.getComputedStyle(element).direction === 'rtl';
}

function rectsFor(range: Range): DOMRect[] {
  return Array.from(range.getClientRects()).filter((rect) => rect.width > 0 || rect.height > 0);
}

function focusRectFor(range: Range, backward: boolean): DOMRect {
  const node = backward ? range.startContainer : range.endContainer;
  const offset = backward ? range.startOffset : range.endOffset;

  if (node instanceof Text) {
    try {
      const caret = node.ownerDocument.createRange();
      caret.setStart(node, offset);
      caret.setEnd(node, offset);
      const rect = caret.getBoundingClientRect();
      if (rect.height > 0 || rect.width > 0) return rect;
    } catch {
      // Fall through to the range's client rectangles.
    }
  }

  const rects = rectsFor(range);
  const rect = backward ? rects[0] : rects[rects.length - 1];
  return rect ?? range.getBoundingClientRect();
}

/**
 * Reads the current page selection, ignoring empty and editable-field
 * selections. The endpoint is the focus point, which is where the user
 * finished the selection. Backward selections sit above their focus line so
 * the icon does not cover the selected text.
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
  const focusRect = focusRectFor(range, backward);
  return {
    text,
    range,
    endpoint: {
      x: focusRect.left,
      y: backward ? focusRect.top : focusRect.bottom,
      above: backward,
      rtl: isRtlNode(backward ? range.startContainer : range.endContainer),
    },
  };
}
