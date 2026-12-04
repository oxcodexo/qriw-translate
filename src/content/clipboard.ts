/**
 * Copies text with the Clipboard API when available, falling back to the
 * legacy textarea plus `execCommand('copy')` path. Returns false so the UI can
 * show an inline error instead of failing silently.
 */
export async function copyText(
  doc: Document,
  text: string,
  container?: ParentNode,
): Promise<boolean> {
  const clipboard = doc.defaultView?.navigator.clipboard;
  if (clipboard) {
    try {
      await clipboard.writeText(text);
      return true;
    } catch {
      // Permission or secure-context failures still get the fallback attempt.
    }
  }

  return copyWithTextarea(doc, text, container);
}

function copyWithTextarea(doc: Document, text: string, container?: ParentNode): boolean {
  const selection = typeof doc.getSelection === 'function' ? doc.getSelection() : null;
  const ranges: Range[] = [];
  if (selection) {
    try {
      for (let index = 0; index < selection.rangeCount; index += 1) {
        ranges.push(selection.getRangeAt(index).cloneRange());
      }
    } catch {
      ranges.length = 0;
    }
  }

  let textarea: HTMLTextAreaElement | null = null;
  try {
    textarea = doc.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.setAttribute('aria-hidden', 'true');
    textarea.style.cssText =
      'position: fixed; top: 0; left: -9999px; width: 1px; height: 1px; opacity: 0; pointer-events: none;';
    (container ?? doc.body ?? doc.documentElement).append(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return doc.execCommand('copy') === true;
  } catch {
    return false;
  } finally {
    textarea?.remove();
    if (selection) {
      try {
        selection.removeAllRanges();
        for (const range of ranges) selection.addRange(range);
      } catch {
        // The page may have changed while the temporary textarea was selected.
      }
    }
  }
}
