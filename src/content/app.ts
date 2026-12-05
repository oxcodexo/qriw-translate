import { clamp, VIEWPORT_MARGIN } from '../geometry/placement';
import { DEFAULT_TARGET_LANGUAGE } from '../language/display-name';
import { createDefaultSettings } from '../settings/repository';
import { isHostExcluded, normalizeSiteEntry } from '../settings/sites';
import type { Settings, SettingsPatch } from '../settings/types';
import { isAbortError, toTranslationError } from '../translation/errors';
import { isTextTooLong, TEXT_TOO_LONG_MESSAGE } from '../translation/limits';
import type { TranslationClient } from '../translation/messaging';
import type { TranslationRequest } from '../translation/types';
import { decideSelection } from './selection-policy';
import {
  isEditableEvent,
  isIgnoredDocument,
  readSelection,
  type SelectionEndpoint,
} from './selection';
import { QriwUi } from './ui';

const MOUSE_SETTLE_DELAY_MS = 120;
const KEYBOARD_SETTLE_DELAY_MS = 120;
const AUTO_OPEN_DELAY_MS = 250;
const NOTICE_DURATION_MS = 4000;
const SELECTION_KEYS = new Set(['Home', 'End', 'PageUp', 'PageDown']);

export interface ContentUiOptions {
  client: TranslationClient;
  getSettings: () => Settings;
  saveSettings: (patch: SettingsPatch) => Promise<Settings>;
}

export interface ContentUiController {
  /**
   * Opens the bubble for an explicit manual translation. This path ignores
   * the automatic selection policy, including exclusions and the icon mode,
   * because the user asked for it from the context menu. The live frame
   * selection supplies the text and anchor; `fallbackText` is used when the
   * selection has already collapsed.
   */
  translateFromContextMenu(fallbackText: string): void;
}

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

export function startContentUi({
  client,
  getSettings,
  saveSettings,
}: ContentUiOptions): ContentUiController | null {
  const doc = document;
  if (isIgnoredDocument(doc)) return null;

  const fallbackSettings = createDefaultSettings();

  let settleTimer: number | null = null;
  let autoOpenTimer: number | null = null;
  let noticeTimer: number | null = null;
  let lastRange: Range | null = null;
  let mouseDownAt: { x: number; y: number } | null = null;
  let activeRequest: AbortController | null = null;

  const currentSettings = (): Settings => {
    try {
      return getSettings();
    } catch {
      return fallbackSettings;
    }
  };

  const cancelSettle = (): void => {
    if (settleTimer !== null) {
      window.clearTimeout(settleTimer);
      settleTimer = null;
    }
  };

  const cancelAutoOpen = (): void => {
    if (autoOpenTimer !== null) {
      window.clearTimeout(autoOpenTimer);
      autoOpenTimer = null;
    }
  };

  const cancelNotice = (): void => {
    if (noticeTimer !== null) {
      window.clearTimeout(noticeTimer);
      noticeTimer = null;
    }
  };

  const cancelActiveRequest = (): void => {
    activeRequest?.abort();
    activeRequest = null;
  };

  const ui = new QriwUi(doc, {
    onTranslate: (request) => {
      cancelAutoOpen();
      void translateText(request);
    },
    getDefaultTarget: () => currentSettings().primaryLanguage || DEFAULT_TARGET_LANGUAGE,
    onClose: cancelActiveRequest,
    onNeverShow: () => {
      void excludeCurrentSite();
    },
  });

  const dismiss = (): void => {
    cancelSettle();
    cancelAutoOpen();
    cancelNotice();
    cancelActiveRequest();
    ui.hide();
    lastRange = null;
  };

  async function excludeCurrentSite(): Promise<void> {
    const site = normalizeSiteEntry(doc.defaultView?.location.hostname ?? '');
    const settings = currentSettings();
    // Close first so the action always feels immediate even if storage is slow.
    dismiss();

    if (!site || isHostExcluded(site, settings.excludedSites)) return;

    try {
      await saveSettings({ excludedSites: [...settings.excludedSites, site] });
    } catch {
      // The bubble is already closed; the next exclusion attempt can retry.
    }
  }

  async function translateText(request: TranslationRequest): Promise<void> {
    cancelAutoOpen();
    cancelActiveRequest();
    const controller = new AbortController();
    activeRequest = controller;
    ui.showLoading(request);

    try {
      const result = await client.translate(
        { text: request.text, source: request.source, target: request.target },
        controller.signal,
      );
      if (activeRequest !== controller || controller.signal.aborted) return;
      ui.showTranslation(result, request);
    } catch (error) {
      if (activeRequest !== controller || controller.signal.aborted || isAbortError(error)) {
        return;
      }

      const translationError = toTranslationError(error);
      if (translationError.code === 'empty-text') {
        dismiss();
        return;
      }
      ui.showError(translationError, request);
    } finally {
      if (activeRequest === controller) {
        activeRequest = null;
      }
    }
  }

  const showLimitNotice = (message: string, endpoint: SelectionEndpoint): void => {
    cancelAutoOpen();
    cancelNotice();
    ui.showNotice(message, endpoint);
    noticeTimer = window.setTimeout(() => {
      noticeTimer = null;
      if (ui.isNoticeVisible) ui.hide();
    }, NOTICE_DURATION_MS);
  };

  const fallbackEndpoint = (): SelectionEndpoint => {
    const width = doc.defaultView?.innerWidth ?? 0;
    const height = doc.defaultView?.innerHeight ?? 0;
    return {
      x: clamp(width / 2, VIEWPORT_MARGIN, Math.max(VIEWPORT_MARGIN, width - VIEWPORT_MARGIN)),
      y: clamp(height / 2, VIEWPORT_MARGIN, Math.max(VIEWPORT_MARGIN, height - VIEWPORT_MARGIN)),
      above: false,
      rtl: false,
    };
  };

  const translateFromContextMenu = (fallbackText: string): void => {
    const snapshot = readSelection(doc);
    const text = (snapshot?.text ?? fallbackText).trim();
    if (!text) return;

    const endpoint = snapshot?.endpoint ?? fallbackEndpoint();
    dismiss();

    if (isTextTooLong(text)) {
      showLimitNotice(TEXT_TOO_LONG_MESSAGE, endpoint);
      return;
    }

    lastRange = snapshot?.range.cloneRange() ?? null;
    ui.showIcon(text, endpoint);
    ui.openBubble();
  };

  const refresh = (): void => {
    settleTimer = null;
    const snapshot = readSelection(doc);
    if (!snapshot) {
      if (ui.isVisible) dismiss();
      return;
    }

    const newSelection = !sameRange(lastRange, snapshot.range);
    if (newSelection) {
      cancelAutoOpen();
      cancelNotice();
      if (ui.isBubbleOpen) ui.closeBubble();
    }
    lastRange = snapshot.range.cloneRange();

    const settings = currentSettings();
    const action = decideSelection({
      text: snapshot.text,
      pageLanguage: doc.documentElement?.lang ?? '',
      primaryLanguage: settings.primaryLanguage,
      selectionMode: settings.selectionMode,
      showSameLanguageIcon: settings.showSameLanguageIcon,
      excluded: isHostExcluded(doc.defaultView?.location.hostname ?? '', settings.excludedSites),
      fromQriwUi: false,
    });
    if (action.type === 'ignore') {
      cancelAutoOpen();
      cancelNotice();
      if (newSelection) {
        dismiss();
      } else if (!ui.isBubbleOpen && ui.isVisible) {
        ui.hide();
      }
      return;
    }

    if (action.type === 'too-long') {
      showLimitNotice(action.message, snapshot.endpoint);
      return;
    }

    cancelNotice();
    ui.showIcon(snapshot.text, snapshot.endpoint);

    if (action.type === 'auto-open') {
      cancelAutoOpen();
      autoOpenTimer = window.setTimeout(() => {
        autoOpenTimer = null;
        if (!sameRange(lastRange, snapshot.range) || ui.isBubbleOpen) return;
        ui.openBubble();
      }, AUTO_OPEN_DELAY_MS);
    }
  };

  const scheduleRefresh = (delay: number): void => {
    cancelSettle();
    cancelAutoOpen();
    settleTimer = window.setTimeout(refresh, delay);
  };

  const onMouseDown = (event: MouseEvent): void => {
    if (ui.ownsEvent(event)) {
      // Keep the page selection intact while the user interacts with Qriw,
      // but leave text fields alone so the language search stays editable.
      if (!isEditableEvent(event)) event.preventDefault();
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
    if (event.detail <= 1 && !dragged && !event.shiftKey) return;
    scheduleRefresh(MOUSE_SETTLE_DELAY_MS);
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && ui.isVisible) {
      // Let the open language picker consume Escape and close itself first.
      if (ui.isLanguagePickerOpen) return;
      dismiss();
      return;
    }
    if (!isSelectionKey(event)) return;
    // Wait for the selection to settle after keyup instead of showing UI while
    // the user is still holding a selection key.
    cancelSettle();
    cancelAutoOpen();
  };

  const onKeyUp = (event: KeyboardEvent): void => {
    if (!isSelectionKey(event) || ui.ownsEvent(event)) return;
    if (isEditableEvent(event)) {
      dismiss();
      return;
    }
    scheduleRefresh(KEYBOARD_SETTLE_DELAY_MS);
  };

  const onSelectionChange = (): void => {
    if (!ui.isVisible || (ui.isBubbleOpen && ui.ownsFocus())) return;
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

  return { translateFromContextMenu };
}
