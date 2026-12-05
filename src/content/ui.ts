import { clamp, placeBubble, VIEWPORT_MARGIN } from '../geometry/placement';
import { searchLanguages, type Language } from '../language/catalog';
import { languageDisplayName } from '../language/display-name';
import { canRetryTranslation, type TranslationError } from '../translation/errors';
import type { TranslationResult } from '../translation/types';
import {
  AUTO_SOURCE,
  createBubbleLanguageState,
  resolvedSourceLanguage,
  swapTranslation,
  withSourceLanguage,
  withTargetLanguage,
  type BubbleLanguageState,
  type BubbleTranslationRequest,
} from './bubble-languages';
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

type LanguagePickerKind = 'source' | 'target';

export interface QriwUiHandlers {
  onTranslate(request: BubbleTranslationRequest): void;
  getDefaultTarget(): string;
  onClose(): void;
  onNeverShow(): void;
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
  private translateLink: HTMLAnchorElement | null = null;
  private sourceLanguageButton: HTMLButtonElement | null = null;
  private targetLanguageButton: HTMLButtonElement | null = null;
  private swapButton: HTMLButtonElement | null = null;
  private pickerHost: HTMLElement | null = null;
  private openPickerKind: LanguagePickerKind | null = null;
  private languages: BubbleLanguageState | null = null;
  private lastRequest: BubbleTranslationRequest | null = null;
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

    this.placeAtSelection(icon, endpoint, ICON_SIZE, ICON_SIZE);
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

    this.placeAtSelection(notice, endpoint, notice.offsetWidth, notice.offsetHeight);
    notice.style.visibility = '';
  }

  openBubble(): void {
    const icon = this.icon;
    if (this.bubble || !icon || !this.selectedText) return;

    const request: BubbleTranslationRequest = {
      text: this.selectedText,
      source: AUTO_SOURCE,
      target: this.handlers.getDefaultTarget(),
    };
    const root = this.ensureRoot();
    this.languages = createBubbleLanguageState(request.target);
    const bubble = this.createBubble();
    bubble.style.visibility = 'hidden';
    root.append(bubble);
    this.bubble = bubble;
    this.sourceExpanded = false;
    this.updateSourceCollapse();
    this.setLanguages(this.languages);
    this.attachSpeech();
    this.showLoading(request);
    bubble.style.visibility = '';
    this.positionBubble();
    this.handlers.onTranslate(request);
  }

  showLoading(request: BubbleTranslationRequest): void {
    const result = this.result;
    if (!result) return;

    this.lastRequest = request;
    this.resetTranslation();
    this.applyRequest(request);
    const status = this.doc.createElement('p');
    status.className = 'qriw-status';
    status.setAttribute('role', 'status');
    status.textContent = 'Translating…';
    result.replaceChildren(status);
    result.setAttribute('aria-busy', 'true');
    this.positionBubble();
  }

  showTranslation(translation: TranslationResult, request: BubbleTranslationRequest): void {
    const result = this.result;
    if (!result) return;

    this.resetTranslation();
    this.lastRequest = request;
    this.translationText = translation.translation;
    const base = this.languages ?? createBubbleLanguageState(request.target);
    this.setLanguages({
      ...base,
      source: request.source,
      target: request.target,
      detectedSource: translation.detectedSource || base.detectedSource,
    });
    this.updateSourceRomanization(translation.sourceRomanization);

    const children: HTMLElement[] = [this.createTranslationSection(translation)];
    const dictionary = this.createDictionary(translation);
    if (dictionary) children.push(dictionary);

    result.replaceChildren(...children);
    result.removeAttribute('aria-busy');
    this.refreshListenButtons();
    this.positionBubble();
  }

  showError(error: TranslationError, request: BubbleTranslationRequest): void {
    const result = this.result;
    if (!result) return;

    this.resetTranslation();
    this.lastRequest = request;
    const base = this.languages ?? createBubbleLanguageState(request.target);
    this.setLanguages({
      ...base,
      source: request.source,
      target: request.target,
      detectedSource: error.detectedSource || base.detectedSource,
    });

    const message = this.doc.createElement('p');
    message.className = 'qriw-error';
    message.setAttribute('role', 'alert');
    message.textContent = error.message;

    const retry = this.doc.createElement('button');
    retry.type = 'button';
    retry.className = 'qriw-retry';
    retry.textContent = 'Retry';
    retry.addEventListener('click', () => {
      if (this.lastRequest) this.handlers.onTranslate(this.lastRequest);
    });

    result.replaceChildren(...(canRetryTranslation(error.code) ? [message, retry] : [message]));
    result.removeAttribute('aria-busy');
    this.positionBubble();
  }

  closeBubble(): void {
    if (!this.bubble) return;

    this.closeLanguagePicker(false);
    this.stopSpeech();
    this.clearCopyTimers();
    this.bubble.remove();
    this.bubble = null;
    this.result = null;
    this.source = null;
    this.sourceRomanization = null;
    this.showMore = null;
    this.translateLink = null;
    this.sourceLanguageButton = null;
    this.targetLanguageButton = null;
    this.swapButton = null;
    this.pickerHost = null;
    this.languages = null;
    this.lastRequest = null;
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
    this.translationText = '';
    this.source?.removeAttribute('lang');
    if (this.sourceRomanization) {
      this.sourceRomanization.textContent = '';
      this.sourceRomanization.hidden = true;
    }
    this.translateLink?.removeAttribute('href');
    if (this.translateLink) this.translateLink.hidden = true;
    this.listenButtons = this.listenButtons.filter((listen) => listen.source);
    this.refreshListenButtons();
  }

  private applyRequest(request: BubbleTranslationRequest): void {
    const base = this.languages ?? createBubbleLanguageState(request.target);
    this.setLanguages({ ...base, source: request.source, target: request.target });
  }

  private setLanguages(languages: BubbleLanguageState): void {
    this.languages = languages;
    this.sourceLanguage = resolvedSourceLanguage(languages);
    this.targetLanguage = languages.target;

    if (this.source) {
      if (this.sourceLanguage) {
        this.source.lang = this.sourceLanguage;
      } else {
        this.source.removeAttribute('lang');
      }
    }

    this.updateLanguageRow();
    this.updateTranslateLink();
    this.refreshListenButtons();
  }

  private updateSourceRomanization(text: string | undefined): void {
    const romanization = this.sourceRomanization;
    if (!romanization) return;
    romanization.textContent = text ?? '';
    romanization.hidden = !text;
  }

  private updateTranslateLink(): void {
    const link = this.translateLink;
    if (!link || !this.targetLanguage) return;

    const source = this.languages ? resolvedSourceLanguage(this.languages) : this.sourceLanguage;
    link.href = googleTranslateUrl(this.selectedText, source, this.targetLanguage);
    link.hidden = !this.translationText;
  }

  private updateLanguageRow(): void {
    const languages = this.languages;
    const sourceButton = this.sourceLanguageButton;
    const targetButton = this.targetLanguageButton;
    if (!languages || !sourceButton || !targetButton) return;

    const sourceName = languageDisplayName(resolvedSourceLanguage(languages));
    const sourceLabel =
      languages.source === AUTO_SOURCE
        ? sourceName
          ? `${sourceName} (detected)`
          : 'Detect language'
        : sourceName || languages.source;
    sourceButton.textContent = sourceLabel;
    sourceButton.setAttribute(
      'aria-label',
      `Source language: ${sourceLabel}. Change source language`,
    );
    sourceButton.setAttribute('aria-expanded', String(this.openPickerKind === 'source'));

    const targetName = languageDisplayName(languages.target) || languages.target;
    targetButton.textContent = targetName;
    targetButton.setAttribute(
      'aria-label',
      `Target language: ${targetName}. Change target language`,
    );
    targetButton.setAttribute('aria-expanded', String(this.openPickerKind === 'target'));

    if (this.swapButton) {
      this.swapButton.disabled = !resolvedSourceLanguage(languages) || !this.translationText;
    }
  }

  private createLanguageRow(): HTMLElement {
    const row = this.doc.createElement('div');
    row.className = 'qriw-language-row';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Translation languages');

    const source = this.createLanguageControl('From');
    const target = this.createLanguageControl('To');

    const swap = this.doc.createElement('button');
    swap.type = 'button';
    swap.className = 'qriw-swap';
    swap.textContent = '\u21c4';
    swap.setAttribute('aria-label', 'Swap source and target languages');
    swap.title = 'Swap languages';
    swap.disabled = true;
    swap.addEventListener('click', () => this.swapLanguages());

    source.button.addEventListener('click', () => this.toggleLanguagePicker('source'));
    target.button.addEventListener('click', () => this.toggleLanguagePicker('target'));

    this.sourceLanguageButton = source.button;
    this.targetLanguageButton = target.button;
    this.swapButton = swap;
    row.append(source.wrapper, swap, target.wrapper);
    return row;
  }

  private createLanguageControl(label: string): {
    wrapper: HTMLElement;
    button: HTMLButtonElement;
  } {
    const wrapper = this.doc.createElement('div');
    wrapper.className = 'qriw-language-control';

    const text = this.doc.createElement('span');
    text.className = 'qriw-language-label';
    text.textContent = label;

    const button = this.doc.createElement('button');
    button.type = 'button';
    button.className = 'qriw-language-button';
    button.setAttribute('aria-haspopup', 'listbox');
    button.setAttribute('aria-expanded', 'false');

    wrapper.append(text, button);
    return { wrapper, button };
  }

  private toggleLanguagePicker(kind: LanguagePickerKind): void {
    if (this.openPickerKind === kind) {
      this.closeLanguagePicker(true);
      return;
    }
    this.openLanguagePicker(kind);
  }

  private openLanguagePicker(kind: LanguagePickerKind): void {
    const host = this.pickerHost;
    if (!host) return;

    this.openPickerKind = kind;
    this.updateLanguageRow();

    const picker = this.doc.createElement('div');
    picker.className = 'qriw-language-picker';

    const search = this.doc.createElement('input');
    search.type = 'search';
    search.className = 'qriw-picker-search';
    search.placeholder = 'Search languages';
    search.setAttribute('aria-label', 'Search languages');
    search.autocomplete = 'off';

    const list = this.doc.createElement('div');
    list.className = 'qriw-picker-list';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', kind === 'source' ? 'Source languages' : 'Target languages');

    const render = (): void => {
      const current = kind === 'source' ? this.languages?.source : this.languages?.target;
      const options: HTMLElement[] = [];
      if (kind === 'source') {
        options.push(
          this.createPickerOption({
            primary: 'Detect language',
            secondary: 'Automatic',
            selected: current === AUTO_SOURCE,
            onChoose: () => this.chooseLanguage(kind, AUTO_SOURCE),
          }),
        );
      }
      for (const language of searchLanguages(search.value)) {
        options.push(
          this.createPickerOption({
            primary: language.englishName,
            language,
            selected: current === language.code,
            onChoose: () => this.chooseLanguage(kind, language.code),
          }),
        );
      }
      if (options.length === 0) {
        const empty = this.doc.createElement('p');
        empty.className = 'qriw-picker-empty';
        empty.textContent = `No languages match “${search.value.trim()}”.`;
        options.push(empty);
      }
      list.replaceChildren(...options);
    };

    search.addEventListener('input', render);
    render();
    picker.append(search, list);

    picker.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        this.closeLanguagePicker(true);
        return;
      }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

      const buttons = Array.from(list.querySelectorAll<HTMLButtonElement>('.qriw-picker-option'));
      if (buttons.length === 0) return;
      event.preventDefault();
      const current =
        event.target instanceof HTMLButtonElement ? buttons.indexOf(event.target) : -1;
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      const next =
        current === -1
          ? delta === 1
            ? 0
            : buttons.length - 1
          : (current + delta + buttons.length) % buttons.length;
      buttons[next]?.focus();
    });

    host.replaceChildren(picker);
    search.focus({ preventScroll: true });
  }

  private createPickerOption(option: {
    primary: string;
    secondary?: string;
    language?: Language;
    selected: boolean;
    onChoose: () => void;
  }): HTMLButtonElement {
    const button = this.doc.createElement('button');
    button.type = 'button';
    button.className = 'qriw-picker-option';
    button.setAttribute('role', 'option');
    button.setAttribute('aria-selected', String(option.selected));

    const names = this.doc.createElement('span');
    names.className = 'qriw-picker-names';

    const primary = this.doc.createElement('span');
    primary.className = 'qriw-picker-english';
    primary.textContent = option.primary;
    names.append(primary);

    if (option.language) {
      const native = this.doc.createElement('span');
      native.className = 'qriw-picker-native';
      native.lang = option.language.code;
      native.dir = option.language.rtl ? 'rtl' : 'ltr';
      native.textContent = option.language.nativeName;
      names.append(native);
    } else if (option.secondary) {
      const secondary = this.doc.createElement('span');
      secondary.className = 'qriw-picker-native';
      secondary.textContent = option.secondary;
      names.append(secondary);
    }

    button.append(names);
    button.addEventListener('click', option.onChoose);
    return button;
  }

  private closeLanguagePicker(focusButton: boolean): void {
    const kind = this.openPickerKind;
    if (!kind) return;

    this.openPickerKind = null;
    this.pickerHost?.replaceChildren();
    this.updateLanguageRow();

    if (!focusButton) return;
    const button = kind === 'source' ? this.sourceLanguageButton : this.targetLanguageButton;
    button?.focus({ preventScroll: true });
  }

  private chooseLanguage(kind: LanguagePickerKind, code: string): void {
    const languages = this.languages;
    if (!languages) return;

    const next =
      kind === 'source' ? withSourceLanguage(languages, code) : withTargetLanguage(languages, code);
    const changed = next.source !== languages.source || next.target !== languages.target;
    this.closeLanguagePicker(false);
    if (!changed) return;

    this.setLanguages(next);
    this.positionBubble();
    this.handlers.onTranslate({
      text: this.selectedText,
      source: next.source,
      target: next.target,
    });
  }

  private swapLanguages(): void {
    const languages = this.languages;
    if (!languages) return;

    const request = swapTranslation(languages, this.translationText);
    if (!request) return;

    this.closeLanguagePicker(false);
    this.selectedText = request.text;
    this.translationText = '';
    if (this.source) this.source.textContent = request.text;
    this.sourceExpanded = false;
    this.updateSourceCollapse();
    this.setLanguages({
      source: request.source,
      target: request.target,
      detectedSource: '',
    });
    this.positionBubble();
    this.handlers.onTranslate(request);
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
    });
    return icon;
  }

  private createBubble(): HTMLElement {
    this.listenButtons = [];
    this.openPickerKind = null;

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

    const languageRow = this.createLanguageRow();

    const pickerHost = this.doc.createElement('div');
    pickerHost.className = 'qriw-picker-host';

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

    const translateLink = this.doc.createElement('a');
    translateLink.className = 'qriw-translate-link';
    translateLink.textContent = 'Open in Google Translate';
    translateLink.target = '_blank';
    translateLink.rel = 'noopener noreferrer';
    translateLink.hidden = true;

    const neverShow = this.doc.createElement('button');
    neverShow.type = 'button';
    neverShow.className = 'qriw-never-show';
    neverShow.textContent = 'Never show on this site';
    neverShow.addEventListener('click', () => this.handlers.onNeverShow());

    footer.append(translateLink, neverShow);

    bubble.addEventListener('click', (event) => {
      if (!this.openPickerKind) return;
      const path = event.composedPath();
      if (this.pickerHost && path.includes(this.pickerHost)) return;
      if (this.sourceLanguageButton && path.includes(this.sourceLanguageButton)) return;
      if (this.targetLanguageButton && path.includes(this.targetLanguageButton)) return;
      this.closeLanguagePicker(false);
    });

    bubble.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      if (this.openPickerKind) {
        this.closeLanguagePicker(true);
        return;
      }
      this.closeBubble();
      this.icon?.focus({ preventScroll: true });
    });

    body.append(languageRow, pickerHost, sourceSection, result);
    bubble.append(header, body, footer);
    header.append(title, close);

    this.result = result;
    this.source = source;
    this.sourceRomanization = sourceRomanization;
    this.showMore = showMore;
    this.translateLink = translateLink;
    this.pickerHost = pickerHost;
    return bubble;
  }

  private placeAtSelection(
    element: HTMLElement,
    endpoint: SelectionEndpoint,
    width: number,
    height: number,
  ): void {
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

    element.style.left = `${left}px`;
    element.style.top = `${top}px`;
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
