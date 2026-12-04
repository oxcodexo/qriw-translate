import { isEditableEvent, isIgnoredDocument, readSelection } from './selection';
import { QriwUi } from './ui';

const SETTLE_DELAY_MS = 120;
const ICON_OFFSET = 6;
const SELECTION_KEYS = new Set(['Home', 'End', 'PageUp', 'PageDown']);

function isSelectionKey(event: KeyboardEvent): boolean {
  if (event.key.startsWith('Arrow')) return true;
  if (SELECTION_KEYS.has(event.key)) return true;
  return (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a';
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
      if (ui.isVisible) dismiss();
      return;
    }

    if (ui.isBubbleOpen && !sameRange(lastRange, snapshot.range)) {
      ui.closeBubble();
    }

    lastRange = snapshot.range.cloneRange();
    ui.showIcon(
      snapshot.text,
      snapshot.endpoint.x + ICON_OFFSET,
      snapshot.endpoint.y + ICON_OFFSET,
    );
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
    if (ui.isVisible) dismiss();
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
    if (event.detail <= 1 && !dragged) return;
    scheduleRefresh();
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && ui.isVisible) {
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
    if (!ui.isVisible) return;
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
    if (ui.isVisible) dismiss();
  };

  const onResize = (): void => {
    if (ui.isVisible) dismiss();
  };

  doc.addEventListener('mousedown', onMouseDown, true);
  doc.addEventListener('mouseup', onMouseUp, true);
  doc.addEventListener('keydown', onKeyDown, true);
  doc.addEventListener('keyup', onKeyUp, true);
  doc.addEventListener('selectionchange', onSelectionChange);
  window.addEventListener('scroll', onScroll, { capture: true, passive: true });
  window.addEventListener('resize', onResize, { passive: true });
}
