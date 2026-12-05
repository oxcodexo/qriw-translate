import {
  GET_SELECTION_MESSAGE,
  parseSelectionResponse,
  type GetSelectionMessage,
} from './protocol';

export interface SelectionTab {
  id?: number | undefined;
}

export interface SelectionTabsApi {
  query(queryInfo: { active: true; currentWindow: true }): Promise<readonly SelectionTab[]>;
  sendMessage(
    tabId: number,
    message: GetSelectionMessage,
    options?: { frameId: number },
  ): Promise<unknown>;
  executeScript?(
    tabId: number,
    details: { allFrames: true; code: string },
  ): Promise<readonly unknown[] | undefined>;
}

export interface SelectionScriptingApi {
  executeScript(injection: {
    target: { tabId: number; allFrames: true };
    func: () => string;
  }): Promise<readonly unknown[]>;
}

export interface SelectionPrefillApi {
  tabs: SelectionTabsApi;
  scripting?: SelectionScriptingApi | undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * The scripting APIs return different shapes: the legacy tabs API returns raw
 * values and the scripting API wraps each frame result in an object. The first
 * non-empty trimmed selection wins.
 */
export function firstSelectionText(results: readonly unknown[]): string {
  for (const value of results) {
    const text = typeof value === 'string' ? value : isRecord(value) ? value.result : undefined;
    if (typeof text !== 'string') continue;
    const trimmed = text.trim();
    if (trimmed) return trimmed;
  }
  return '';
}

/**
 * Runs inside the page, so it must be self-contained: the scripting API
 * serializes this function without any closure. Editable-field selections are
 * out of scope, matching the content script.
 */
function readFrameSelection(): string {
  const editable = 'input, textarea, select';
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return '';
  const text = selection.toString().trim();
  if (!text) return '';

  const active = document.activeElement;
  if (active instanceof Element && active.matches(editable)) return '';

  const range = selection.getRangeAt(0);
  const node = range.commonAncestorContainer;
  const container = node instanceof Element ? node : node.parentElement;
  if (container?.closest(editable)) return '';
  return text;
}

const PROBE_SELECTION_CODE = `(${readFrameSelection.toString()})()`;

async function activeTabId(tabs: SelectionTabsApi): Promise<number | null> {
  try {
    const [tab] = await tabs.query({ active: true, currentWindow: true });
    return tab?.id ?? null;
  } catch {
    return null;
  }
}

async function readTopFrameSelection(tabs: SelectionTabsApi, tabId: number): Promise<string> {
  try {
    const response = await tabs.sendMessage(tabId, { type: GET_SELECTION_MESSAGE }, { frameId: 0 });
    return parseSelectionResponse(response);
  } catch {
    return '';
  }
}

async function readFrameSelections(api: SelectionPrefillApi, tabId: number): Promise<string> {
  if (api.tabs.executeScript) {
    try {
      const results = await api.tabs.executeScript(tabId, {
        allFrames: true,
        code: PROBE_SELECTION_CODE,
      });
      const text = firstSelectionText(results ?? []);
      if (text) return text;
    } catch {
      // Partial host access or a restricted frame can reject this path.
    }
  }

  if (api.scripting) {
    try {
      const results = await api.scripting.executeScript({
        target: { tabId, allFrames: true },
        func: readFrameSelection,
      });
      return firstSelectionText(results);
    } catch {
      // Restricted pages cannot be scripted.
    }
  }

  return '';
}

/**
 * Best-effort prefill for the popup: ask the top frame's content script first,
 * then probe every frame through the script-execution API. Any failure or an
 * unavailable content script yields an empty popup instead of an error.
 */
export async function readActiveTabSelection(api: SelectionPrefillApi): Promise<string> {
  const tabId = await activeTabId(api.tabs);
  if (tabId === null) return '';

  const topFrameSelection = await readTopFrameSelection(api.tabs, tabId);
  if (topFrameSelection) return topFrameSelection;

  return readFrameSelections(api, tabId);
}
