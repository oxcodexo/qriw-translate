import { clamp, placeBubble, VIEWPORT_MARGIN } from '../geometry/placement';
import { languageDisplayName } from '../language/display-name';
import { canRetryTranslation, type TranslationError } from '../translation/errors';
import type { TranslationResult } from '../translation/types';
import { createQriwMark } from './mark';
import type { SelectionEndpoint } from './selection';
import { qriwStyles } from './styles';

const ICON_SIZE = 24;
const ICON_OFFSET = 6;

export interface QriwUiHandlers {
  onTranslate(text: string): void;
  onClose(): void;
}

export class QriwUi {
  private readonly doc: Document;
  private readonly handlers: QriwUiHandlers;
  private host: HTMLElement | null = null;
  private root: HTMLElement | null = null;
  private icon: HTMLButtonElement | null = null;
  private bubble: HTMLElement | null = null;
  private result: HTMLElement | null = null;
  private selectedText = '';

  constructor(doc: Document, handlers: QriwUiHandlers) {
    this.doc = doc;
    this.handlers = handlers;
  }

  get isIconVisible(): boolean {
    return this.host !== null;
  }

  get isBubbleOpen(): boolean {
    return this.bubble !== null;
  }

  ownsEvent(event: Event): boolean {
    return this.host !== null && event.composedPath().includes(this.host);
  }

  showIcon(text: string, endpoint: SelectionEndpoint): void {
    const root = this.ensureRoot();
    if (this.bubble && text !== this.selectedText) {
      this.closeBubble();
    }
    this.selectedText = text;

    let icon = this.icon;
    if (!icon) {
      icon = this.createIcon();
      root.append(icon);
      this.icon = icon;
    }

    const width = this.viewportWidth();
    const height = this.viewportHeight();
    const horizontalAnchor = endpoint.rtl
      ? endpoint.x - ICON_OFFSET - ICON_SIZE
      : endpoint.x + ICON_OFFSET;
    const left = clamp(
      horizontalAnchor,
      VIEWPORT_MARGIN,
      Math.max(VIEWPORT_MARGIN, width - VIEWPORT_MARGIN - ICON_SIZE),
    );
    const verticalAnchor = endpoint.above
      ? endpoint.y - ICON_OFFSET - ICON_SIZE
      : endpoint.y + ICON_OFFSET;
    const top = clamp(
      verticalAnchor,
      VIEWPORT_MARGIN,
      Math.max(VIEWPORT_MARGIN, height - VIEWPORT_MARGIN - ICON_SIZE),
    );

    icon.style.left = `${left}px`;
    icon.style.top = `${top}px`;
  }

  openBubble(): void {
    const icon = this.icon;
    if (this.bubble || !icon || !this.selectedText) return;

    const root = this.ensureRoot();
    const bubble = this.createBubble();
    bubble.style.visibility = 'hidden';
    root.append(bubble);
    this.bubble = bubble;
    this.showLoading();
    bubble.style.visibility = '';
  }

  showLoading(): void {
    const result = this.result;
    if (!result) return;

    const status = this.doc.createElement('p');
    status.className = 'qriw-status';
    status.setAttribute('role', 'status');
    status.textContent = 'Translating…';
    result.replaceChildren(status);
    result.setAttribute('aria-busy', 'true');
    this.positionBubble();
  }

  showTranslation(translation: TranslationResult): void {
    const result = this.result;
    if (!result) return;

    const children: HTMLElement[] = [];
    if (translation.detectedSource) {
      const detected = this.doc.createElement('p');
      detected.className = 'qriw-detected';
      detected.textContent = `Detected: ${languageDisplayName(translation.detectedSource)}`;
      children.push(detected);
    }

    const text = this.doc.createElement('p');
    text.className = 'qriw-translation';
    text.setAttribute('dir', 'auto');
    text.textContent = translation.translation;
    children.push(text);

    result.replaceChildren(...children);
    result.removeAttribute('aria-busy');
    this.positionBubble();
  }

  showError(error: TranslationError): void {
    const result = this.result;
    if (!result) return;

    const message = this.doc.createElement('p');
    message.className = 'qriw-error';
    message.setAttribute('role', 'alert');
    message.textContent = error.message;

    const retry = this.doc.createElement('button');
    retry.type = 'button';
    retry.className = 'qriw-retry';
    retry.textContent = 'Retry';
    retry.addEventListener('click', () => {
      this.handlers.onTranslate(this.selectedText);
    });

    result.replaceChildren(...(canRetryTranslation(error.code) ? [message, retry] : [message]));
    result.removeAttribute('aria-busy');
    this.positionBubble();
  }

  closeBubble(): void {
    if (!this.bubble) return;
    this.bubble.remove();
    this.bubble = null;
    this.result = null;
    this.handlers.onClose();
  }

  hide(): void {
    this.closeBubble();
    this.host?.remove();
    this.host = null;
    this.root = null;
    this.icon = null;
    this.selectedText = '';
  }

  private ensureRoot(): HTMLElement {
    if (this.root) return this.root;

    const host = this.doc.createElement('qriw-translate-ui');
    host.style.cssText = [
      'all: initial !important',
      'position: fixed !important',
      'inset: 0 !important',
      'display: block !important',
      'width: 100% !important',
      'height: 100% !important',
      'overflow: visible !important',
      'pointer-events: none !important',
      'z-index: 2147483647 !important',
    ].join('; ');

    const shadow = host.attachShadow({ mode: 'open' });
    const style = this.doc.createElement('style');
    style.textContent = qriwStyles;

    const root = this.doc.createElement('div');
    root.className = 'qriw-root';

    shadow.append(style, root);
    this.doc.documentElement.append(host);

    this.host = host;
    this.root = root;
    return root;
  }

  private createIcon(): HTMLButtonElement {
    const icon = this.doc.createElement('button');
    icon.type = 'button';
    icon.className = 'qriw-icon';
    icon.setAttribute('aria-label', 'Translate selection with Qriw');
    icon.title = 'Translate selection with Qriw';
    icon.append(createQriwMark(this.doc));
    icon.addEventListener('click', () => {
      if (this.bubble || !this.selectedText) return;
      this.openBubble();
      this.handlers.onTranslate(this.selectedText);
    });
    return icon;
  }

  private createBubble(): HTMLElement {
    const bubble = this.doc.createElement('div');
    bubble.className = 'qriw-bubble';
    bubble.setAttribute('role', 'dialog');
    bubble.setAttribute('aria-label', 'Qriw Translate');

    const header = this.doc.createElement('div');
    header.className = 'qriw-bubble-header';

    const title = this.doc.createElement('span');
    title.className = 'qriw-bubble-title';
    title.textContent = 'Qriw Translate';

    const close = this.doc.createElement('button');
    close.type = 'button';
    close.className = 'qriw-close';
    close.setAttribute('aria-label', 'Close Qriw Translate');
    close.textContent = '\u00d7';
    close.addEventListener('click', () => {
      this.closeBubble();
      this.icon?.focus({ preventScroll: true });
    });

    const body = this.doc.createElement('div');
    body.className = 'qriw-bubble-body';

    const sourceLabel = this.doc.createElement('p');
    sourceLabel.className = 'qriw-source-label';
    sourceLabel.textContent = 'Selected text';

    const source = this.doc.createElement('p');
    source.className = 'qriw-source';
    source.setAttribute('dir', 'auto');
    source.textContent = this.selectedText;

    const result = this.doc.createElement('div');
    result.className = 'qriw-result';
    result.setAttribute('aria-live', 'polite');

    header.append(title, close);
    body.append(sourceLabel, source, result);
    bubble.append(header, body);
    this.result = result;
    return bubble;
  }

  private viewportWidth(): number {
    return this.doc.defaultView?.innerWidth ?? 0;
  }

  private viewportHeight(): number {
    return this.doc.defaultView?.innerHeight ?? 0;
  }

  private positionBubble(): void {
    const icon = this.icon;
    const bubble = this.bubble;
    if (!icon || !bubble) return;

    // Use the layout size rather than the animated rect so the fade/scale
    // animation cannot skew placement.
    const iconRect = icon.getBoundingClientRect();
    const position = placeBubble({
      anchor: {
        left: iconRect.left,
        top: iconRect.top,
        width: iconRect.width,
        height: iconRect.height,
      },
      viewport: {
        width: this.viewportWidth(),
        height: this.viewportHeight(),
      },
      bubble: {
        width: bubble.offsetWidth,
        height: bubble.offsetHeight,
      },
    });

    bubble.style.left = `${position.left}px`;
    bubble.style.top = `${position.top}px`;
  }
}
