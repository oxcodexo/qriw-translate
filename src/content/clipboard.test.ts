import { describe, expect, it, vi } from 'vitest';
import { copyText } from './clipboard';

interface FakeTextarea {
  value: string;
  style: { cssText: string };
  setAttribute(name: string, value: string): void;
  select(): void;
  setSelectionRange(start: number, end: number): void;
  remove(): void;
}

function fakeDocument(options: {
  writeText?: (text: string) => Promise<void>;
  execCommand?: () => boolean;
  selection?: Selection;
}) {
  const textarea: FakeTextarea = {
    value: '',
    style: { cssText: '' },
    setAttribute: vi.fn(),
    select: vi.fn(),
    setSelectionRange: vi.fn(),
    remove: vi.fn(),
  };
  const append = vi.fn();
  const execCommand = vi.fn(options.execCommand ?? (() => true));

  const doc = {
    defaultView: options.writeText
      ? { navigator: { clipboard: { writeText: options.writeText } } }
      : null,
    createElement: vi.fn(() => textarea),
    body: { append },
    execCommand,
    ...(options.selection ? { getSelection: () => options.selection } : {}),
  };

  return { doc: doc as unknown as Document, textarea, append, execCommand };
}

describe('copyText', () => {
  it('uses the Clipboard API when it succeeds', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    const { doc, execCommand } = fakeDocument({ writeText });

    await expect(copyText(doc, 'hello')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('hello');
    expect(execCommand).not.toHaveBeenCalled();
  });

  it('falls back to a temporary textarea when the Clipboard API is unavailable', async () => {
    const { doc, textarea, append, execCommand } = fakeDocument({});

    await expect(copyText(doc, 'مرحبا')).resolves.toBe(true);
    expect(append).toHaveBeenCalledWith(textarea);
    expect(textarea.value).toBe('مرحبا');
    expect(textarea.select).toHaveBeenCalled();
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(textarea.remove).toHaveBeenCalled();
  });

  it('falls back to the textarea when the Clipboard API rejects', async () => {
    const writeText = vi.fn(() => Promise.reject(new Error('denied')));
    const { doc, execCommand } = fakeDocument({ writeText });

    await expect(copyText(doc, 'hello')).resolves.toBe(true);
    expect(execCommand).toHaveBeenCalledWith('copy');
  });

  it('reports failure when the fallback copy command fails', async () => {
    const { doc } = fakeDocument({ execCommand: () => false });

    await expect(copyText(doc, 'hello')).resolves.toBe(false);
  });

  it('restores the page selection after the fallback', async () => {
    const clone = { marker: 'selection' } as unknown as Range;
    const range = { cloneRange: () => clone } as unknown as Range;
    const removeAllRanges = vi.fn();
    const addRange = vi.fn();
    const selection = {
      rangeCount: 1,
      getRangeAt: () => range,
      removeAllRanges,
      addRange,
    } as unknown as Selection;
    const { doc } = fakeDocument({ selection });

    await expect(copyText(doc, 'hello')).resolves.toBe(true);
    expect(removeAllRanges).toHaveBeenCalled();
    expect(addRange).toHaveBeenCalledWith(clone);
  });
});
