import { browser } from 'wxt/browser';
import {
  AUTO_SOURCE,
  resolvedSourceLanguage,
  swapTranslation,
  type BubbleLanguageState,
} from '../../src/content/bubble-languages';
import { copyText } from '../../src/content/clipboard';
import { createQriwMark } from '../../src/content/mark';
import { buildDictionaryEntries, googleTranslateUrl } from '../../src/content/result';
import { selectVoice } from '../../src/content/speech';
import { LANGUAGES } from '../../src/language/catalog';
import { languageDisplayName } from '../../src/language/display-name';
import { readActiveTabSelection, type SelectionPrefillApi } from '../../src/popup/prefill';
import { createBrowserSettingsRepository } from '../../src/settings/browser';
import { createDefaultSettings } from '../../src/settings/repository';
import type { Settings } from '../../src/settings/types';
import {
  canRetryTranslation,
  isAbortError,
  TranslationError,
  toTranslationError,
} from '../../src/translation/errors';
import { isTextTooLong, MAX_TEXT_LENGTH } from '../../src/translation/limits';
import { createTranslationClient } from '../../src/translation/messaging';
import type { TranslationRequest, TranslationResult } from '../../src/translation/types';
import './style.css';

const TYPING_DEBOUNCE_MS = 400;
const COPY_FEEDBACK_MS = 1500;
const COPY_ERROR_MS = 4000;

function requireElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing popup element: ${selector}`);
  return element;
}

const sourceSelect = requireElement<HTMLSelectElement>('#source-language');
const targetSelect = requireElement<HTMLSelectElement>('#target-language');
const swapButton = requireElement<HTMLButtonElement>('#swap-languages');
const sourceText = requireElement<HTMLTextAreaElement>('#source-text');
const charCount = requireElement<HTMLElement>('#char-count');
const translateButton = requireElement<HTMLButtonElement>('#translate');
const resultRegion = requireElement<HTMLElement>('#result');
const googleLink = requireElement<HTMLAnchorElement>('#google-link');
const optionsButton = requireElement<HTMLButtonElement>('#open-options');

const repository = createBrowserSettingsRepository();
const client = createTranslationClient({
  sendMessage: (message) => browser.runtime.sendMessage(message),
});
const prefillApi = createPrefillApi();

let settings: Settings = createDefaultSettings();
let source = AUTO_SOURCE;
let target = settings.primaryLanguage;
let detectedSource = '';
let translationText = '';
let lastRequest: TranslationRequest | null = null;
let activeRequest: AbortController | null = null;
let debounceTimer: number | undefined;
let copyTimer: number | undefined;
let listenButton: HTMLButtonElement | null = null;
let voicesChangedHandler: (() => void) | null = null;
let userEdited = false;
let prefillStarted = false;

function createPrefillApi(): SelectionPrefillApi {
  const tabs = browser.tabs;
  return {
    tabs: {
      query: (queryInfo) => tabs.query(queryInfo),
      sendMessage: (tabId, message, options) => tabs.sendMessage(tabId, message, options),
      ...(typeof tabs.executeScript === 'function'
        ? {
            executeScript: (tabId: number, details: { allFrames: true; code: string }) =>
              tabs.executeScript(tabId, details),
          }
        : {}),
    },
    ...(typeof browser.scripting?.executeScript === 'function'
      ? {
          scripting: {
            executeScript: (injection: {
              target: { tabId: number; allFrames: true };
              func: () => string;
            }) => browser.scripting.executeScript(injection),
          },
        }
      : {}),
  };
}

function currentLanguages(): BubbleLanguageState {
  return { source, target, detectedSource };
}

function resolvedSource(): string {
  return resolvedSourceLanguage(currentLanguages());
}

function currentRequest(): TranslationRequest {
  return { text: sourceText.value, source, target };
}

function setText(text: string): void {
  sourceText.value = text;
  updateCounter(text.length);
  const end = text.length;
  sourceText.setSelectionRange(end, end);
}

function updateCounter(length = sourceText.value.length): void {
  charCount.textContent = `${length.toLocaleString('en-US')} / ${MAX_TEXT_LENGTH.toLocaleString('en-US')}`;
  charCount.dataset.state = length >= MAX_TEXT_LENGTH ? 'limit' : '';
}

function languageOption(language: (typeof LANGUAGES)[number]): HTMLOptionElement {
  const option = new Option(language.englishName, language.code);
  option.lang = language.code;
  option.title = language.nativeName;
  return option;
}

function ensureLanguageOption(select: HTMLSelectElement, code: string): void {
  if (Array.from(select.options).some((option) => option.value === code)) return;
  select.append(new Option(languageDisplayName(code) || code, code));
}

function updateDetectedSourceLabel(): void {
  const autoOption = sourceSelect.options.item(0);
  if (!autoOption || autoOption.value !== AUTO_SOURCE) return;

  const detectedName = languageDisplayName(detectedSource);
  autoOption.textContent =
    source === AUTO_SOURCE && detectedName ? `${detectedName} (detected)` : 'Detect language';
}

function populateLanguageControls(): void {
  sourceSelect.replaceChildren(new Option('Detect language', AUTO_SOURCE));
  for (const language of LANGUAGES) sourceSelect.append(languageOption(language));
  targetSelect.replaceChildren(...LANGUAGES.map(languageOption));

  ensureLanguageOption(sourceSelect, source);
  ensureLanguageOption(targetSelect, target);
  sourceSelect.value = source;
  targetSelect.value = target;
  updateDetectedSourceLabel();
}

function updateSwapState(): void {
  swapButton.disabled = !resolvedSource() || !translationText.trim();
}

function clearCopyTimer(): void {
  if (copyTimer !== undefined) {
    window.clearTimeout(copyTimer);
    copyTimer = undefined;
  }
}

function resetTranslation(): void {
  translationText = '';
  detectedSource = '';
  lastRequest = null;
  listenButton = null;
  clearCopyTimer();
  googleLink.hidden = true;
  googleLink.removeAttribute('href');
  updateDetectedSourceLabel();
  updateSwapState();
}

function renderEmpty(): void {
  resetTranslation();
  const empty = document.createElement('p');
  empty.className = 'result-empty';
  empty.textContent = 'Type or paste text to translate. It translates as you type.';
  resultRegion.replaceChildren(empty);
  resultRegion.removeAttribute('aria-busy');
}

function renderLoading(request: TranslationRequest): void {
  resetTranslation();
  lastRequest = request;

  const status = document.createElement('p');
  status.className = 'result-status';
  status.setAttribute('role', 'status');
  status.textContent = 'Translating…';
  resultRegion.replaceChildren(status);
  resultRegion.setAttribute('aria-busy', 'true');
}

function renderError(error: TranslationError): void {
  const request = lastRequest;
  resetTranslation();
  lastRequest = request;

  const message = document.createElement('p');
  message.className = 'result-error';
  message.setAttribute('role', 'alert');
  message.textContent = error.message;

  const children: HTMLElement[] = [message];
  if (request && canRetryTranslation(error.code)) {
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'retry-button';
    retry.textContent = 'Retry';
    retry.addEventListener('click', () => {
      void translate(request);
    });
    children.push(retry);
  }

  resultRegion.replaceChildren(...children);
  resultRegion.removeAttribute('aria-busy');
  updateSwapState();
}

function createDictionarySection(translation: TranslationResult): HTMLElement | null {
  const entries = buildDictionaryEntries(translation.dictionary, translation.definitions);
  if (entries.length === 0) return null;

  const section = document.createElement('section');
  section.className = 'dictionary';
  section.setAttribute('aria-label', 'Dictionary');

  const title = document.createElement('p');
  title.className = 'dictionary-title';
  title.textContent = 'Dictionary';
  section.append(title);

  for (const entry of entries) {
    const group = document.createElement('div');
    group.className = 'dictionary-entry';

    const partOfSpeech = document.createElement('p');
    partOfSpeech.className = 'part-of-speech';
    partOfSpeech.textContent = entry.partOfSpeech;
    group.append(partOfSpeech);

    if (entry.terms.length > 0) {
      const terms = document.createElement('p');
      terms.className = 'terms';
      terms.setAttribute('dir', 'auto');
      terms.textContent = entry.terms.join(' · ');
      group.append(terms);
    }

    if (entry.definitions.length > 0) {
      const definitions = document.createElement('ol');
      definitions.className = 'definitions';
      definitions.setAttribute('dir', 'auto');
      for (const definition of entry.definitions) {
        const item = document.createElement('li');
        item.textContent = definition;
        definitions.append(item);
      }
      group.append(definitions);
    }

    section.append(group);
  }

  return section;
}

function renderTranslation(translation: TranslationResult): void {
  resetTranslation();
  translationText = translation.translation;
  detectedSource = translation.detectedSource;
  updateDetectedSourceLabel();

  const section = document.createElement('section');
  section.className = 'translation-section';
  section.setAttribute('aria-label', 'Translation');

  const header = document.createElement('div');
  header.className = 'section-header';

  const label = document.createElement('p');
  label.className = 'section-label';
  label.textContent = 'Translation';

  const actions = document.createElement('div');
  actions.className = 'actions';

  const copyStatus = document.createElement('span');
  copyStatus.className = 'copy-status';
  copyStatus.setAttribute('role', 'status');

  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'action-button';
  copy.textContent = 'Copy';
  copy.setAttribute('aria-label', 'Copy translation');
  copy.addEventListener('click', () => {
    void copyTranslation(copyStatus, copy);
  });

  const listen = document.createElement('button');
  listen.type = 'button';
  listen.className = 'action-button qriw-listen';
  listen.textContent = 'Listen';
  listen.setAttribute('aria-label', 'Listen to translation');
  listen.hidden = true;
  listen.addEventListener('click', () => {
    speak(translationText, target);
  });
  listenButton = listen;

  actions.append(copyStatus, copy, listen);
  header.append(label, actions);

  const text = document.createElement('p');
  text.className = 'translation-text';
  text.setAttribute('dir', 'auto');
  if (target) text.lang = target;
  text.textContent = translation.translation;

  section.append(header, text);
  if (translation.targetRomanization) {
    const romanization = document.createElement('p');
    romanization.className = 'romanization';
    romanization.setAttribute('dir', 'auto');
    romanization.textContent = translation.targetRomanization;
    section.append(romanization);
  }

  const dictionary = createDictionarySection(translation);
  if (dictionary) {
    resultRegion.replaceChildren(section, dictionary);
  } else {
    resultRegion.replaceChildren(section);
  }
  resultRegion.removeAttribute('aria-busy');

  if (translationText.trim()) {
    googleLink.href = googleTranslateUrl(sourceText.value, resolvedSource(), target);
    googleLink.hidden = false;
  }

  updateSwapState();
  refreshListenButton();
}

async function copyTranslation(status: HTMLElement, button: HTMLButtonElement): Promise<void> {
  let copied = false;
  try {
    copied = await copyText(document, translationText);
  } catch {
    // Surface unexpected clipboard failures as the same inline error.
  }
  if (!status.isConnected) return;

  button.focus({ preventScroll: true });
  showCopyFeedback(status, copied ? 'Copied' : "Couldn't copy", !copied);
}

function showCopyFeedback(status: HTMLElement, message: string, isError: boolean): void {
  clearCopyTimer();
  status.textContent = message;
  status.dataset.state = isError ? 'error' : 'copied';

  copyTimer = window.setTimeout(
    () => {
      copyTimer = undefined;
      status.textContent = '';
      status.dataset.state = '';
    },
    isError ? COPY_ERROR_MS : COPY_FEEDBACK_MS,
  );
}

function attachSpeech(): void {
  const synthesis = window.speechSynthesis;
  if (!synthesis || voicesChangedHandler) return;

  voicesChangedHandler = () => refreshListenButton();
  synthesis.addEventListener('voiceschanged', voicesChangedHandler);
  synthesis.getVoices();
}

function refreshListenButton(): void {
  if (!listenButton) return;

  const supported = typeof SpeechSynthesisUtterance !== 'undefined';
  const voices = window.speechSynthesis?.getVoices() ?? [];
  listenButton.hidden = !supported || !target || selectVoice(voices, target) === null;
}

function speak(text: string, language: string): void {
  if (!text || !language) return;

  const synthesis = window.speechSynthesis;
  if (!synthesis || typeof SpeechSynthesisUtterance === 'undefined') return;

  const voice = selectVoice(synthesis.getVoices(), language);
  if (!voice) return;

  synthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = language || voice.lang;
  synthesis.speak(utterance);
}

function cancelDebounce(): void {
  if (debounceTimer !== undefined) {
    window.clearTimeout(debounceTimer);
    debounceTimer = undefined;
  }
}

function cancelActiveRequest(): void {
  activeRequest?.abort();
  activeRequest = null;
}

async function translate(request: TranslationRequest): Promise<void> {
  if (!request.text.trim()) {
    renderEmpty();
    return;
  }
  if (isTextTooLong(request.text)) {
    renderError(new TranslationError('too-long'));
    return;
  }

  cancelActiveRequest();
  const controller = new AbortController();
  activeRequest = controller;
  renderLoading(request);

  try {
    const result = await client.translate(
      { text: request.text, source: request.source, target: request.target },
      controller.signal,
    );
    if (activeRequest !== controller || controller.signal.aborted) return;
    renderTranslation(result);
  } catch (error) {
    if (activeRequest !== controller || controller.signal.aborted || isAbortError(error)) return;

    const translationError = toTranslationError(error);
    if (translationError.code === 'empty-text') {
      renderEmpty();
      return;
    }

    renderError(translationError);
    if (translationError.detectedSource) {
      detectedSource = translationError.detectedSource;
      updateDetectedSourceLabel();
    }
  } finally {
    if (activeRequest === controller) activeRequest = null;
  }
}

function retranslate(): void {
  cancelDebounce();
  const request = currentRequest();
  if (!request.text.trim()) {
    renderEmpty();
    return;
  }
  void translate(request);
}

function scheduleTranslation(): void {
  cancelDebounce();
  debounceTimer = window.setTimeout(() => {
    debounceTimer = undefined;
    if (!sourceText.value.trim()) return;
    void translate(currentRequest());
  }, TYPING_DEBOUNCE_MS);
}

function onSourceInput(): void {
  userEdited = true;
  cancelDebounce();
  cancelActiveRequest();

  if (sourceText.value.length > MAX_TEXT_LENGTH) {
    const caret = sourceText.selectionStart;
    sourceText.value = sourceText.value.slice(0, MAX_TEXT_LENGTH);
    const nextCaret = Math.min(caret, MAX_TEXT_LENGTH);
    sourceText.setSelectionRange(nextCaret, nextCaret);
  }

  updateCounter();
  resetTranslation();
  resultRegion.replaceChildren();
  resultRegion.removeAttribute('aria-busy');

  if (!sourceText.value.trim()) {
    renderEmpty();
    return;
  }
  scheduleTranslation();
}

async function loadSettings(): Promise<Settings> {
  try {
    return await repository.load();
  } catch {
    return createDefaultSettings();
  }
}

async function init(): Promise<void> {
  const brandMark = document.querySelector<HTMLElement>('.brand-mark');
  brandMark?.append(createQriwMark(document));

  populateLanguageControls();
  updateCounter();
  renderEmpty();
  attachSpeech();
  sourceText.focus({ preventScroll: true });

  settings = await loadSettings();
  target = settings.primaryLanguage;
  populateLanguageControls();

  const selection = await readActiveTabSelection(prefillApi);
  if (userEdited || prefillStarted || !selection) return;

  prefillStarted = true;
  setText(selection);
  if (isTextTooLong(selection)) {
    renderError(new TranslationError('too-long'));
    return;
  }

  // The user opening the popup with a selection counts as the explicit
  // translate action, so the prefill runs exactly once without a debounce.
  void translate(currentRequest());
}

sourceSelect.addEventListener('change', () => {
  source = sourceSelect.value;
  detectedSource = '';
  updateDetectedSourceLabel();
  retranslate();
});

targetSelect.addEventListener('change', () => {
  // This is a per-popup override; the saved primary language is untouched.
  target = targetSelect.value;
  detectedSource = '';
  updateDetectedSourceLabel();
  retranslate();
});

swapButton.addEventListener('click', () => {
  const request = swapTranslation(currentLanguages(), translationText);
  if (!request) return;

  source = request.source;
  target = request.target;
  detectedSource = '';
  populateLanguageControls();
  setText(request.text);
  userEdited = true;
  cancelDebounce();
  void translate(request);
});

translateButton.addEventListener('click', () => {
  retranslate();
});

sourceText.addEventListener('input', () => {
  onSourceInput();
});

sourceText.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
  event.preventDefault();
  retranslate();
});

optionsButton.addEventListener('click', () => {
  void Promise.resolve(browser.runtime.openOptionsPage()).catch(() => undefined);
});

window.addEventListener('pagehide', () => {
  cancelActiveRequest();
  cancelDebounce();
  const synthesis = window.speechSynthesis;
  synthesis?.cancel();
  if (synthesis && voicesChangedHandler) {
    synthesis.removeEventListener('voiceschanged', voicesChangedHandler);
  }
  voicesChangedHandler = null;
});

void init();
