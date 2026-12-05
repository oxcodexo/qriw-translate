import {
  CONTEXT_MENU_ID,
  CONTEXT_MENU_TITLE,
  CONTEXT_TRANSLATE_MESSAGE,
  isContextMenuAck,
  type ContextMenuTranslateMessage,
} from './protocol';

export const CONTEXT_MENU_WARNING_TITLE = "Qriw can't translate the selection on this page.";
export const CONTEXT_MENU_WARNING_DURATION_MS = 4000;

export interface ContextMenuProperties {
  id: string;
  title: string;
  contexts: ['selection'];
}

export interface ContextMenuClickInfo {
  menuItemId: string | number;
  frameId?: number | undefined;
  selectionText?: string | undefined;
}

export interface ContextMenuTab {
  id?: number | undefined;
}

export interface ContextMenusApi {
  create(properties: ContextMenuProperties): unknown;
  remove(id: string): unknown;
  onClicked: {
    addListener(listener: (info: ContextMenuClickInfo, tab?: ContextMenuTab) => void): void;
  };
}

export interface ContextMenuRuntimeApi {
  onInstalled: {
    addListener(listener: () => void): void;
  };
  onStartup: {
    addListener(listener: () => void): void;
  };
}

export interface ContextMenuTabsApi {
  sendMessage(
    tabId: number,
    message: ContextMenuTranslateMessage,
    options: { frameId: number },
  ): unknown;
}

export interface ContextMenuActionApi {
  setBadgeText(details: { text: string; tabId?: number }): unknown;
  setTitle?(details: { title: string; tabId?: number }): unknown;
}

export interface ContextMenuOptions {
  menus: ContextMenusApi;
  runtime: ContextMenuRuntimeApi;
  tabs: ContextMenuTabsApi;
  action?: ContextMenuActionApi | null;
  warningDurationMs?: number;
}

/**
 * The menu item is selection-only by design: there is no page-translation
 * item. Removing before creating keeps install and startup from leaving
 * duplicate entries after a reload or update.
 */
export async function ensureContextMenu(menus: ContextMenusApi): Promise<void> {
  try {
    await Promise.resolve(menus.remove(CONTEXT_MENU_ID));
  } catch {
    // The item does not exist yet.
  }

  try {
    await Promise.resolve(
      menus.create({
        id: CONTEXT_MENU_ID,
        title: CONTEXT_MENU_TITLE,
        contexts: ['selection'],
      }),
    );
  } catch {
    // A concurrent creation already added the fixed item.
  }
}

function setActionState(
  action: ContextMenuActionApi,
  text: string,
  title: string,
  tabId: number,
): void {
  try {
    void Promise.resolve(action.setBadgeText({ text, tabId })).catch(() => undefined);
    if (action.setTitle) {
      void Promise.resolve(action.setTitle({ title, tabId })).catch(() => undefined);
    }
  } catch {
    // Badge feedback is best-effort and never blocks the click.
  }
}

/**
 * Creates the menu on install and startup, then routes selection clicks to
 * the exact frame that opened the menu. A failed delivery means no content
 * script can run there, so the tab badge shows a generic warning instead of
 * leaving a half-open bubble.
 */
export function registerContextMenu({
  menus,
  runtime,
  tabs,
  action = null,
  warningDurationMs = CONTEXT_MENU_WARNING_DURATION_MS,
}: ContextMenuOptions): void {
  const install = (): void => {
    void ensureContextMenu(menus);
  };
  runtime.onInstalled.addListener(install);
  runtime.onStartup.addListener(install);

  const warningTimers = new Map<number, ReturnType<typeof setTimeout>>();

  const warn = (tabId: number): void => {
    if (!action) return;

    setActionState(action, '!', CONTEXT_MENU_WARNING_TITLE, tabId);
    const existing = warningTimers.get(tabId);
    if (existing !== undefined) clearTimeout(existing);

    warningTimers.set(
      tabId,
      setTimeout(() => {
        warningTimers.delete(tabId);
        setActionState(action, '', CONTEXT_MENU_TITLE, tabId);
      }, warningDurationMs),
    );
  };

  menus.onClicked.addListener((info, tab) => {
    if (info.menuItemId !== CONTEXT_MENU_ID) return;

    const text = info.selectionText?.trim();
    const tabId = tab?.id;
    if (!text || tabId === undefined) return;

    void (async () => {
      try {
        const response = await tabs.sendMessage(
          tabId,
          { type: CONTEXT_TRANSLATE_MESSAGE, text },
          { frameId: info.frameId ?? 0 },
        );
        if (!isContextMenuAck(response)) warn(tabId);
      } catch {
        warn(tabId);
      }
    })();
  });
}
