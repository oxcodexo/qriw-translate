import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CONTEXT_MENU_WARNING_DURATION_MS,
  CONTEXT_MENU_WARNING_TITLE,
  ensureContextMenu,
  registerContextMenu,
  type ContextMenuClickInfo,
  type ContextMenuProperties,
  type ContextMenuTab,
  type ContextMenusApi,
  type ContextMenuRuntimeApi,
  type ContextMenuTabsApi,
} from './background';
import {
  CONTEXT_MENU_ID,
  CONTEXT_MENU_TITLE,
  CONTEXT_TRANSLATE_MESSAGE,
  type ContextMenuTranslateMessage,
} from './protocol';

interface SentMessage {
  tabId: number;
  message: ContextMenuTranslateMessage;
  options: { frameId: number };
}

interface BadgeCall {
  text: string;
  tabId?: number;
}

interface TitleCall {
  title: string;
  tabId?: number;
}

function createMenus(): {
  menus: ContextMenusApi;
  items: Map<string, ContextMenuProperties>;
  click(info: ContextMenuClickInfo, tab?: ContextMenuTab): void;
} {
  const items = new Map<string, ContextMenuProperties>();
  let listener: ((info: ContextMenuClickInfo, tab?: ContextMenuTab) => void) | null = null;

  return {
    items,
    menus: {
      create(properties) {
        if (items.has(properties.id)) throw new Error('duplicate context menu item');
        items.set(properties.id, properties);
        return properties.id;
      },
      remove(id) {
        if (!items.delete(id)) throw new Error('missing context menu item');
        return Promise.resolve();
      },
      onClicked: {
        addListener(next) {
          listener = next;
        },
      },
    },
    click(info, tab) {
      listener?.(info, tab);
    },
  };
}

function createRuntime(): {
  runtime: ContextMenuRuntimeApi;
  install(): void;
  startup(): void;
} {
  const installed: Array<() => void> = [];
  const started: Array<() => void> = [];
  return {
    runtime: {
      onInstalled: {
        addListener(listener) {
          installed.push(listener);
        },
      },
      onStartup: {
        addListener(listener) {
          started.push(listener);
        },
      },
    },
    install() {
      for (const listener of installed) listener();
    },
    startup() {
      for (const listener of started) listener();
    },
  };
}

function createTabs(): {
  tabs: ContextMenuTabsApi;
  sent: SentMessage[];
  respond(response: unknown): void;
  fail(error: unknown): void;
} {
  const sent: SentMessage[] = [];
  let response: unknown = { ok: true };
  let failure: unknown = null;

  return {
    sent,
    tabs: {
      sendMessage(tabId, message, options) {
        sent.push({ tabId, message, options });
        return failure === null ? Promise.resolve(response) : Promise.reject(failure);
      },
    },
    respond(next) {
      response = next;
    },
    fail(error) {
      failure = error;
    },
  };
}

function createAction(): {
  action: {
    setBadgeText(details: BadgeCall): Promise<void>;
    setTitle(details: TitleCall): Promise<void>;
  };
  badges: BadgeCall[];
  titles: TitleCall[];
} {
  const badges: BadgeCall[] = [];
  const titles: TitleCall[] = [];
  return {
    badges,
    titles,
    action: {
      async setBadgeText(details) {
        badges.push(details);
      },
      async setTitle(details) {
        titles.push(details);
      },
    },
  };
}

async function flushMicrotasks(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
}

afterEach(() => {
  vi.useRealTimers();
});

describe('ensureContextMenu', () => {
  it('creates exactly one static selection-only item', async () => {
    const { menus, items } = createMenus();

    await ensureContextMenu(menus);

    expect([...items.values()]).toEqual([
      {
        id: CONTEXT_MENU_ID,
        title: 'Translate selection with Qriw',
        contexts: ['selection'],
      },
    ]);
  });

  it('replaces an existing item instead of duplicating it', async () => {
    const { menus, items } = createMenus();

    await ensureContextMenu(menus);
    await ensureContextMenu(menus);

    expect(items.size).toBe(1);
  });
});

describe('registerContextMenu', () => {
  it('creates the menu on install and startup without duplicates', async () => {
    const { menus, items } = createMenus();
    const { runtime, install, startup } = createRuntime();
    const { tabs } = createTabs();

    registerContextMenu({ menus, runtime, tabs, action: null });
    install();
    startup();
    await flushMicrotasks();

    expect(items.size).toBe(1);
    expect(items.get(CONTEXT_MENU_ID)?.contexts).toEqual(['selection']);
  });

  it('sends the selection text to the clicked frame and expects an acknowledgement', async () => {
    const { menus, click } = createMenus();
    const { runtime } = createRuntime();
    const { tabs, sent } = createTabs();
    const { action, badges } = createAction();

    registerContextMenu({ menus, runtime, tabs, action });
    click({ menuItemId: CONTEXT_MENU_ID, frameId: 7, selectionText: '  Bonjour  ' }, { id: 3 });
    await flushMicrotasks();

    expect(sent).toEqual([
      {
        tabId: 3,
        message: { type: CONTEXT_TRANSLATE_MESSAGE, text: 'Bonjour' },
        options: { frameId: 7 },
      },
    ]);
    expect(badges).toEqual([]);
  });

  it('defaults to the top frame when no frame id is reported', async () => {
    const { menus, click } = createMenus();
    const { runtime } = createRuntime();
    const { tabs, sent } = createTabs();

    registerContextMenu({ menus, runtime, tabs, action: null });
    click({ menuItemId: CONTEXT_MENU_ID, selectionText: 'Bonjour' }, { id: 3 });
    await flushMicrotasks();

    expect(sent[0]?.options).toEqual({ frameId: 0 });
  });

  it('ignores other menu items and empty selections', async () => {
    const { menus, click } = createMenus();
    const { runtime } = createRuntime();
    const { tabs, sent } = createTabs();

    registerContextMenu({ menus, runtime, tabs, action: null });
    click({ menuItemId: 'some-other-item', selectionText: 'Bonjour' }, { id: 3 });
    click({ menuItemId: CONTEXT_MENU_ID, selectionText: '   ' }, { id: 3 });
    click({ menuItemId: CONTEXT_MENU_ID, selectionText: 'Bonjour' }, {});
    await flushMicrotasks();

    expect(sent).toEqual([]);
  });

  it('warns on the tab when no content script receives the message', async () => {
    vi.useFakeTimers();
    const { menus, click } = createMenus();
    const { runtime } = createRuntime();
    const { tabs, fail } = createTabs();
    const { action, badges, titles } = createAction();

    registerContextMenu({ menus, runtime, tabs, action });
    fail(new Error('Could not establish connection'));
    click({ menuItemId: CONTEXT_MENU_ID, selectionText: 'Bonjour' }, { id: 5 });
    await flushMicrotasks();

    expect(badges[0]).toEqual({ text: '!', tabId: 5 });
    expect(titles[0]).toEqual({ title: CONTEXT_MENU_WARNING_TITLE, tabId: 5 });

    vi.advanceTimersByTime(CONTEXT_MENU_WARNING_DURATION_MS);

    expect(badges.at(-1)).toEqual({ text: '', tabId: 5 });
    expect(titles.at(-1)).toEqual({ title: CONTEXT_MENU_TITLE, tabId: 5 });
  });

  it('warns when the content script does not acknowledge the message', async () => {
    const { menus, click } = createMenus();
    const { runtime } = createRuntime();
    const { tabs, respond } = createTabs();
    const { action, badges } = createAction();

    registerContextMenu({ menus, runtime, tabs, action });
    respond(undefined);
    click({ menuItemId: CONTEXT_MENU_ID, selectionText: 'Bonjour' }, { id: 5 });
    await flushMicrotasks();

    expect(badges[0]).toEqual({ text: '!', tabId: 5 });
  });
});
