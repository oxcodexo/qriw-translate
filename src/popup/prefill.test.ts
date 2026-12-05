import { describe, expect, it, vi } from 'vitest';
import { GET_SELECTION_MESSAGE } from './protocol';
import { firstSelectionText, readActiveTabSelection, type SelectionPrefillApi } from './prefill';

function tabsApi(
  overrides: Partial<SelectionPrefillApi['tabs']> = {},
): SelectionPrefillApi['tabs'] {
  return {
    query: vi.fn().mockResolvedValue([{ id: 42 }]),
    sendMessage: vi.fn().mockResolvedValue({ text: '' }),
    ...overrides,
  };
}

describe('firstSelectionText', () => {
  it('returns the first trimmed, non-empty frame result', () => {
    expect(firstSelectionText(['', '   ', '  Hola  ', 'Bonjour'])).toBe('Hola');
  });

  it('reads results from the scripting API shape', () => {
    expect(firstSelectionText([{ result: '' }, { result: '  Bonjour ' }, { result: 'Hola' }])).toBe(
      'Bonjour',
    );
  });

  it('ignores malformed frame results', () => {
    expect(firstSelectionText([null, 42, {}, { result: 7 }, 'Hola'])).toBe('Hola');
  });

  it('returns an empty string when no frame has a selection', () => {
    expect(firstSelectionText(['', { result: ' ' }, undefined])).toBe('');
  });
});

describe('readActiveTabSelection', () => {
  it('returns the top-frame selection without injecting into frames', async () => {
    const sendMessage = vi.fn().mockResolvedValue({ text: '  Bonjour  ' });
    const executeScript = vi.fn();

    const selection = await readActiveTabSelection({
      tabs: tabsApi({ sendMessage, executeScript }),
    });

    expect(selection).toBe('Bonjour');
    expect(sendMessage).toHaveBeenCalledWith(42, { type: GET_SELECTION_MESSAGE }, { frameId: 0 });
    expect(executeScript).not.toHaveBeenCalled();
  });

  it('tries every frame through the legacy injection API when the top frame is empty', async () => {
    const executeScript = vi.fn().mockResolvedValue(['', '  Hola  ', 'Bonjour']);

    const selection = await readActiveTabSelection({
      tabs: tabsApi({ executeScript }),
    });

    expect(selection).toBe('Hola');
    expect(executeScript).toHaveBeenCalledWith(42, expect.objectContaining({ allFrames: true }));
  });

  it('tries every frame through the scripting API when no legacy API exists', async () => {
    const executeScript = vi.fn().mockResolvedValue([{ result: '' }, { result: 'Hola' }]);

    const selection = await readActiveTabSelection({
      tabs: tabsApi(),
      scripting: { executeScript },
    });

    expect(selection).toBe('Hola');
    expect(executeScript).toHaveBeenCalledWith(
      expect.objectContaining({ target: { tabId: 42, allFrames: true } }),
    );
  });

  it('starts empty when the page is restricted and injection fails', async () => {
    const selection = await readActiveTabSelection({
      tabs: tabsApi({
        sendMessage: vi.fn().mockRejectedValue(new Error('no content script')),
        executeScript: vi.fn().mockRejectedValue(new Error('cannot inject')),
      }),
    });

    expect(selection).toBe('');
  });

  it('starts empty when there is no active tab', async () => {
    const selection = await readActiveTabSelection({
      tabs: tabsApi({ query: vi.fn().mockResolvedValue([]) }),
    });

    expect(selection).toBe('');
  });
});
