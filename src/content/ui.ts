import { clamp, placeBubble, VIEWPORT_MARGIN } from '../geometry/placement';
import { languageDisplayName } from '../language/display-name';
import { canRetryTranslation, type TranslationError } from '../translation/errors';
import type { TranslationResult } from '../translation/types';
import { copyText } from './clipboard';
import { createQriwMark } from './mark';
import { buildDictionaryEntries, googleTranslateUrl } from './result';
import type { SelectionEndpoint } from './selection';
import { selectVoice } from './speech';
import { qriwStyles } from './styles';

const ICON_SIZE = 24;
const ICON_OFFSET = 6;
const COPY_FEEDBACK_MS = 1500;
const COPY_ERROR_MS = 4000;

export interface QriwUiHandlers {
  onTranslate(text: string): void;
  onClose(): void;
}

interface ListenButton {
  button: HTMLButtonElement;
  getLanguage(): string;
  source: boolean;
}

export class QriwUi {
  private readonly doc: Document;
  private readonly handlers: QriwUiHandlers;
  private host: HTMLElement | null = null;
  private root: HTMLElement | null = null;
  private icon: HTMLButtonElement | null = null;
  private notice: HTMLParagraphElement | null = null;
  private bubble: HTMLElement | null = null;
  private result: HTMLElement | null = null;
  private source: HTMLParagraphElement | null = null;
  private sourceRomanization: HTMLParagraphElement | null = null;
  private showMore: HTMLButtonElement | null = null;
  private footer: HTMLElement | null = null;
  private translateLink: HTMLAnchorElement | null = null;
  private selectedText = '';
  private sourceLanguage = '';
  private targetLanguage = '';
  private translationText = '';
  private sourceExpanded = false;
  private listenButtons: ListenButton[] = [];
  private voicesChangedHandler: (() => void) | null = null;
  private copyTimers = new Map<HTMLElement, number>();

  constructor(doc: Document, handlers: QriwUiHandlers) {
    this.doc = doc;
    this.handlers = handlers;
  }

  get isVisible(): boolean {
    return this.host !== null;
  }

  get isNoticeVisible(): boolean {
    return this.notice !== null;
  }

  get isBubbleOpen(): boolean {
    return this.bubble !== null;
  }

  ownsEvent(event: Event): boolean {
    return this.host !== null && event.composedPath().includes(this.host);
  }

  ownsFocus(): boolean {
    const active = this.doc.activeElement;
    return this.host !== null && active !== null && this.host.contains(active);
  }

  showIcon(text: string, endpoint: SelectionEndpoint): void {
    const root = this.ensureRoot();
    if (this.notice) {
      this.notice.remove();
      this.notice = null;
    }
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

  /**
   * A compact, non-interactive message anchored at the selection. It replaces
   * the icon and is used for the over-limit case, where no translation should
   * be requested.
   */
  showNotice(message: string, endpoint: SelectionEndpoint): void {
    if (this.bubble) this.closeBubble();
    if (this.icon) {
      this.icon.remove();
      this.icon = null;
    }
    this.selectedText = '';

    const root = this.ensureRoot();
    let notice = this.notice;
    if (!notice) {
      notice = this.doc.createElement('p');
      notice.className = 'qriw-notice';
      notice.setAttribute('role', 'alert');
      notice.style.visibility = 'hidden';
      root.append(notice);
      this.notice = notice;
    }
    notice.textContent = message;

    const width = notice.offsetWidth;
    const height = notice.offsetHeight;
    const horizontalAnchor = endpoint.rtl
      ? endpoint.x - ICON_OFFSET - width
      : endpoint.x + ICON_OFFSET;
    const left = clamp(
      horizontalAnchor,
      VIEWPORT_MARGIN,
      Math.max(VIEWPORT_MARGIN, this.viewportWidth() - VIEWPORT_MARGIN - width),
    );
    const verticalAnchor = endpoint.above
      ? endpoint.y - ICON_OFFSET - height
      : endpoint.y + ICON_OFFSET;
    const top = clamp(
      verticalAnchor,
      VIEWPORT_MARGIN,
      Math.max(VIEWPORT_MARGIN, this.viewportHeight() - VIEWPORT_MARGIN - height),
    );

    notice.style.left = `${left}px`;
    notice.style.top = `${top}px`;
    notice.style.visibility = '';
  }

  openBubble(): void {
    const icon = this.icon;
    if (this.bubble || !icon || !this.selectedText) return;

    const root = this.ensureRoot();
    const bubble = this.createBubble();
    bubble.style.visibility = 'hidden';
    root.append(bubble);
    this.bubble = bubble;
    this.sourceExpanded = false;
    this.updateSourceCollapse();
    this.attachSpeech();
    this.showLoading();
    bubble.style.visibility = '';
    this.positionBubble();
  }

  showLoading(): void {
    const result = this.result;
    if (!result) return;

    this.resetTranslation();
    const status = this.doc.createElement('p');
    status.className = 'qriw-status';
    status.setAttribute('role', 'status');
    status.textContent = 'Translating…';
    result.replaceChildren(status);
    result.setAttribute('aria-busy', 'true');
    this.positionBubble();
  }

  showTranslation(translation: TranslationResult, targetLanguage: string): void {
    const result = this.result;
    if (!result) return;

    this.resetTranslation();
    this.sourceLanguage = translation.detectedSource;
    this.targetLanguage = targetLanguage;
    this.translationText = translation.translation;

    if (this.source) {
      if (translation.detectedSource) {
        this.source.lang = translation.detectedSource;
      } else {
        this.source.removeAttribute('lang');
      }
    }
    this.updateSourceRomanization(translation.sourceRomanization);
    this.updateTranslateLink();

    const children: HTMLElement[] = [
      this.createLanguageRow(translation.detectedSource, targetLanguage),
      this.createTranslationSection(translation),
    ];
    const dictionary = this.createDictionary(translation);
    if (dictionary) children.push(dictionary);

    result.replaceChildren(...children);
    result.removeAttribute('aria-busy');
    this.refreshListenButtons();
    this.positionBubble();
  }

  showError(error: TranslationError): void {
    const result = this.result;
    if (!result) return;

    this.resetTranslation();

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

    this.stopSpeech();
    this.clearCopyTimers();
    this.bubble.remove();
    this.bubble = null;
    this.result = null;
    this.source = null;
    this.sourceRomanization = null;
    this.showMore = null;
    this.footer = null;
    this.translateLink = null;
    this.sourceLanguage = '';
    this.targetLanguage = '';
    this.translationText = '';
    this.sourceExpanded = false;
    this.listenButtons = [];
    this.handlers.onClose();
  }

  hide(): void {
    this.closeBubble();
    this.host?.remove();
    this.host = null;
    this.root = null;
    this.icon = null;
    this.notice = null;
    this.selectedText = '';
  }

  private resetTranslation(): void {
    this.sourceLanguage = '';
    this.targetLanguage = '';
    this.translationText = '';
    this.source?.removeAttribute('lang');
    if (this.sourceRomanization) {
      this.sourceRomanization.textContent = '';
      this.sourceRomanization.hidden = true;
    }
    if (this.footer) this.footer.hidden = true;
    this.translateLink?.removeAttribute('href');
    this.listenButtons = this.listenButtons.filter((listen) => listen.source);
    this.refreshListenButtons();
  }

  private updateSourceRomanization(text: string | undefined): void {
    const romanization = this.sourceRomanization;
    if (!romanization) return;
    romanization.textContent = text ?? '';
    romanization.hidden = !text;
  }

  private updateTranslateLink(): void {
    const footer = this.footer;
    const link = this.translateLink;
    if (!footer || !link || !this.targetLanguage) return;
    link.href = googleTranslateUrl(this.selectedText, this.sourceLanguage, this.targetLanguage);
    footer.hidden = false;
  }

  private createLanguageRow(detectedSource: string, targetLanguage: string): HTMLElement {
    const row = this.doc.createElement('p');
    row.className = 'qriw-language-row';

    const detected = languageDisplayName(detectedSource);
    const target = languageDisplayName(targetLanguage) || targetLanguage;
    if (detected) {
      const detectedLabel = this.doc.createElement('span');
      detectedLabel.className = 'qriw-language-source';
      detectedLabel.textContent = `Detected: ${detected}`;

      const arrow = this.doc.createElement('span');
      arrow.className = 'qriw-language-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';

      row.append(detectedLabel, arrow);
    }

    const targetName = this.doc.createElement('span');
    targetName.className = 'qriw-language-target';
    targetName.textContent = detected ? target : `Target: ${target}`;
    row.append(targetName);

    row.setAttribute(
      'aria-label',
      detected ? `Detected source: ${detected}. Target: ${target}.` : `Target: ${target}.`,
    );
    return row;
  }

  private createTranslationSection(translation: TranslationResult): HTMLElement {
    const section = this.doc.createElement('section');
    section.className = 'qriw-translation-section';
    section.setAttribute('aria-label', 'Translation');

    const header = this.createSectionHeader('Translation');
    this.addCopyAction(header.actions, 'Copy translation', () => this.translationText);
    this.addListenAction(
      header.actions,
      'Listen to translation',
      () => this.translationText,
      () => this.targetLanguage,
    );

    const text = this.doc.createElement('p');
    text.className = 'qriw-translation';
    text.setAttribute('dir', 'auto');
    if (this.targetLanguage) text.lang = this.targetLanguage;
    text.textContent = translation.translation;

    section.append(header.header, text);
    if (translation.targetRomanization) {
      section.append(this.createRomanization(translation.targetRomanization));
    }
    return section;
  }

  private createDictionary(translation: TranslationResult): HTMLElement | null {
    const entries = buildDictionaryEntries(translation.dictionary, translation.definitions);
    if (entries.length === 0) return null;

    const section = this.doc.createElement('section');
    section.className = 'qriw-dictionary';
    section.setAttribute('aria-label', 'Dictionary');

    const title = this.doc.createElement('p');
    title.className = 'qriw-dictionary-title';
    title.textContent = 'Dictionary';
    section.append(title);

    for (const entry of entries) {
      const group = this.doc.createElement('div');
      group.className = 'qriw-dictionary-entry';

      const partOfSpeech = this.doc.createElement('p');
      partOfSpeech.className = 'qriw-part-of-speech';
      partOfSpeech.textContent = entry.partOfSpeech;
      group.append(partOfSpeech);

      if (entry.terms.length > 0) {
        const terms = this.doc.createElement('p');
        terms.className = 'qriw-terms';
        terms.setAttribute('dir', 'auto');
        terms.textContent = entry.terms.join(' · ');
        group.append(terms);
      }

      if (entry.definitions.length > 0) {
        const definitions = this.doc.createElement('ol');
        definitions.className = 'qriw-definitions';
        definitions.setAttribute('dir', 'auto');
        for (const definition of entry.definitions) {
          const item = this.doc.createElement('li');
          item.textContent = definition;
          definitions.append(item);
        }
        group.append(definitions);
      }

      section.append(group);
    }

    return section;
  }

  private createSectionHeader(label: string): { header: HTMLElement; actions: HTMLElement } {
    const header = this.doc.createElement('div');
    header.className = 'qriw-section-header';

    const text = this.doc.createElement('p');
    text.className = 'qriw-section-label';
    text.textContent = label;

    const actions = this.doc.createElement('div');
    actions.className = 'qriw-actions';

    header.append(text, actions);
    return { header, actions };
  }

  private addCopyAction(actions: HTMLElement, label: string, getText: () => string): void {
    const status = this.doc.createElement('span');
    status.className = 'qriw-copy-status';
    status.setAttribute('role', 'status');

    const button = this.doc.createElement('button');
    button.type = 'button';
    button.className = 'qriw-action';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', label);
    button.addEventListener('click', () => {
      void this.copy(status, button, getText());
    });

    actions.append(status, button);
  }

  private addListenAction(
    actions: HTMLElement,
    label: string,
    getText: () => string,
    getLanguage: () => string,
    source = false,
  ): void {
    const button = this.doc.createElement('button');
    button.type = 'button';
    button.className = 'qriw-action qriw-listen';
    button.textContent = 'Listen';
    button.setAttribute('aria-label', label);
    button.hidden = true;
    button.addEventListener('click', () => {
      this.speak(getText(), getLanguage());
    });

    this.listenButtons.push({ button, getLanguage, source });
    actions.append(button);
  }

  private createRomanization(text: string): HTMLParagraphElement {
    const romanization = this.doc.createElement('p');
    romanization.className = 'qriw-romanization';
    romanization.setAttribute('dir', 'auto');
    romanization.textContent = text;
    return romanization;
  }

  private async copy(status: HTMLElement, button: HTMLButtonElement, text: string): Promise<void> {
    let copied = false;
    try {
      copied = await copyText(this.doc, text, this.root ?? undefined);
    } catch {
      // Surface unexpected clipboard failures as the same inline error.
    }
    if (!this.bubble) return;
    button.focus({ preventScroll: true });
    this.showCopyFeedback(status, copied ? 'Copied' : "Couldn't copy", !copied);
  }

  private showCopyFeedback(status: HTMLElement, message: string, isError: boolean): void {
    const view = this.doc.defaultView;
    const existing = this.copyTimers.get(status);
    if (existing !== undefined) view?.clearTimeout(existing);

    status.textContent = message;
    status.dataset.state = isError ? 'error' : 'copied';

    const timer = view?.setTimeout(
      () => {
        status.textContent = '';
        delete status.dataset.state;
        this.copyTimers.delete(status);
      },
      isError ? COPY_ERROR_MS : COPY_FEEDBACK_MS,
    );
    if (timer !== undefined) this.copyTimers.set(status, timer);
  }

  private clearCopyTimers(): void {
    const view = this.doc.defaultView;
    for (const timer of this.copyTimers.values()) view?.clearTimeout(timer);
    this.copyTimers.clear();
  }

  private attachSpeech(): void {
    const synthesis = this.doc.defaultView?.speechSynthesis;
    if (!synthesis || this.voicesChangedHandler) return;

    this.voicesChangedHandler = () => this.refreshListenButtons();
    synthesis.addEventListener('voiceschanged', this.voicesChangedHandler);
    synthesis.getVoices();
    this.refreshListenButtons();
  }

  private refreshListenButtons(): void {
    const supported = typeof SpeechSynthesisUtterance !== 'undefined';
    const voices = this.doc.defaultView?.speechSynthesis?.getVoices() ?? [];
    for (const { button, getLanguage } of this.listenButtons) {
      const language = getLanguage();
      button.hidden = !supported || !language || selectVoice(voices, language) === null;
    }
  }

  private speak(text: string, language: string): void {
    if (!text || !language) return;

    const synthesis = this.doc.defaultView?.speechSynthesis;
    if (!synthesis || typeof SpeechSynthesisUtterance === 'undefined') return;

    const voice = selectVoice(synthesis.getVoices(), language);
    if (!voice) return;

    synthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = language || voice.lang;
    synthesis.speak(utterance);
  }

  private stopSpeech(): void {
    const synthesis = this.doc.defaultView?.speechSynthesis;
    synthesis?.cancel();
    if (synthesis && this.voicesChangedHandler) {
      synthesis.removeEventListener('voiceschanged', this.voicesChangedHandler);
    }
    this.voicesChangedHandler = null;
  }

  private updateSourceCollapse(): void {
    const source = this.source;
    const button = this.showMore;
    if (!source || !button) return;

    if (this.sourceExpanded) {
      source.classList.remove('qriw-source-collapsed');
      button.hidden = false;
      button.textContent = 'Show less';
      button.setAttribute('aria-expanded', 'true');
      return;
    }

    source.classList.add('qriw-source-collapsed');
    const overflows = source.scrollHeight > source.clientHeight + 1;
    if (overflows) {
      button.hidden = false;
      button.textContent = 'Show more';
      button.setAttribute('aria-expanded', 'false');
    } else {
      source.classList.remove('qriw-source-collapsed');
      button.hidden = true;
      button.setAttribute('aria-expanded', 'false');
    }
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
    this.listenButtons = [];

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

    const sourceSection = this.doc.createElement('section');
    sourceSection.className = 'qriw-source-section';
    sourceSection.setAttribute('aria-label', 'Selected text');
    const sourceHeader = this.createSectionHeader('Selected text');
    this.addCopyAction(sourceHeader.actions, 'Copy source', () => this.selectedText);
    this.addListenAction(
      sourceHeader.actions,
      'Listen to source',
      () => this.selectedText,
      () => this.sourceLanguage,
      true,
    );

    const source = this.doc.createElement('p');
    source.className = 'qriw-source';
    source.setAttribute('dir', 'auto');
    source.textContent = this.selectedText;

    const showMore = this.doc.createElement('button');
    showMore.type = 'button';
    showMore.className = 'qriw-show-more';
    showMore.textContent = 'Show more';
    showMore.setAttribute('aria-expanded', 'false');
    showMore.hidden = true;
    showMore.addEventListener('click', () => {
      this.sourceExpanded = !this.sourceExpanded;
      this.updateSourceCollapse();
      this.positionBubble();
    });

    const sourceRomanization = this.doc.createElement('p');
    sourceRomanization.className = 'qriw-romanization';
    sourceRomanization.setAttribute('dir', 'auto');
    sourceRomanization.hidden = true;

    sourceSection.append(sourceHeader.header, source, showMore, sourceRomanization);

    const result = this.doc.createElement('div');
    result.className = 'qriw-result';
    result.setAttribute('aria-live', 'polite');

    const footer = this.doc.createElement('div');
    footer.className = 'qriw-bubble-footer';
    footer.hidden = true;

    const translateLink = this.doc.createElement('a');
    translateLink.className = 'qriw-translate-link';
    translateLink.textContent = 'Open in Google Translate';
    translateLink.target = '_blank';
    translateLink.rel = 'noopener noreferrer';
    footer.append(translateLink);

    body.append(sourceSection, result);
    bubble.append(header, body, footer);
    header.append(title, close);

    this.result = result;
    this.source = source;
    this.sourceRomanization = sourceRomanization;
    this.showMore = showMore;
    this.footer = footer;
    this.translateLink = translateLink;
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
