import { isEditableEvent, isIgnoredDocument, readSelection } from './selection';
import { QriwUi } from './ui';

const SETTLE_DELAY_MS = 120;
const SELECTION_KEYS = new Set(['Home', 'End', 'PageUp', 'PageDown']);

function isSelectionKey(event: KeyboardEvent): boolean {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
    return true;
  }
  if (!event.shiftKey) return false;
  return event.key.startsWith('Arrow') || SELECTION_KEYS.has(event.key);
}

function sameRange(first: Range | null, second: Range): boolean {
  if (!first) return false;
  try {
    return (
      first.compareBoundaryPoints(Range.START_TO_START, second) === 0 &&
      first.compareBoundaryPoints(Range.END_TO_END, second) === 0
    );
  } catch {
    return false;
  }
}

export function startContentUi(): void {
  const doc = document;
  if (isIgnoredDocument(doc)) return;

  const ui = new QriwUi(doc);
  let settleTimer: number | null = null;
  let lastRange: Range | null = null;
  let mouseDownAt: { x: number; y: number } | null = null;

  const cancelSettle = (): void => {
    if (settleTimer !== null) {
      window.clearTimeout(settleTimer);
      settleTimer = null;
    }
  };

  const dismiss = (): void => {
    cancelSettle();
    ui.hide();
    lastRange = null;
  };

  const refresh = (): void => {
    settleTimer = null;
    const snapshot = readSelection(doc);
    if (!snapshot) {
      if (ui.isIconVisible) dismiss();
      return;
    }

    if (ui.isBubbleOpen && !sameRange(lastRange, snapshot.range)) {
      ui.closeBubble();
    }

    lastRange = snapshot.range.cloneRange();
    ui.showIcon(snapshot.text, snapshot.endpoint);
  };

  const scheduleRefresh = (): void => {
    cancelSettle();
    settleTimer = window.setTimeout(refresh, SETTLE_DELAY_MS);
  };

  const onMouseDown = (event: MouseEvent): void => {
    if (ui.ownsEvent(event)) {
      // Keep the page selection intact while the user interacts with Qriw.
      event.preventDefault();
      mouseDownAt = null;
      return;
    }
    if (event.button === 0) {
      mouseDownAt = { x: event.clientX, y: event.clientY };
    }
    if (ui.isIconVisible) dismiss();
  };

  const onMouseUp = (event: MouseEvent): void => {
    const start = mouseDownAt;
    mouseDownAt = null;
    if (event.button !== 0 || ui.ownsEvent(event)) return;
    if (isEditableEvent(event)) {
      dismiss();
      return;
    }

    const dragged = start ? Math.hypot(event.clientX - start.x, event.clientY - start.y) > 3 : true;
    if (event.detail <= 1 && !dragged && !event.shiftKey) return;
    scheduleRefresh();
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && ui.isIconVisible) {
      dismiss();
    }
  };

  const onKeyUp = (event: KeyboardEvent): void => {
    if (!isSelectionKey(event) || ui.ownsEvent(event)) return;
    if (isEditableEvent(event)) {
      dismiss();
      return;
    }
    scheduleRefresh();
  };

  const onSelectionChange = (): void => {
    if (!ui.isIconVisible) return;
    const selection = doc.getSelection();
    if (
      !selection ||
      selection.rangeCount === 0 ||
      selection.isCollapsed ||
      !selection.toString().trim()
    ) {
      dismiss();
    }
  };

  const onScroll = (event: Event): void => {
    if (ui.ownsEvent(event)) return;
    if (ui.isIconVisible) dismiss();
  };

  const onResize = (): void => {
    if (ui.isIconVisible) dismiss();
  };

  doc.addEventListener('mousedown', onMouseDown, true);
  doc.addEventListener('mouseup', onMouseUp, true);
  doc.addEventListener('keydown', onKeyDown, true);
  doc.addEventListener('keyup', onKeyUp, true);
  doc.addEventListener('selectionchange', onSelectionChange);
  window.addEventListener('scroll', onScroll, { capture: true, passive: true });
  window.addEventListener('resize', onResize, { passive: true });
}
