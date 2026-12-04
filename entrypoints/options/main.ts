import { browser } from 'wxt/browser';
import { createQriwMark } from '../../src/content/mark';
import { getLanguage, LANGUAGES, searchLanguages, type Language } from '../../src/language/catalog';
import { createSettingsRepository } from '../../src/settings/repository';
import type { Settings } from '../../src/settings/types';
import './style.css';

const repository = createSettingsRepository({
  sync: browser.storage.sync,
  local: browser.storage.local,
});

function requireElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing options element: ${selector}`);
  return element;
}

const searchInput = requireElement<HTMLInputElement>('#language-search');
const languageList = requireElement<HTMLElement>('#language-list');
const languageCount = requireElement<HTMLElement>('#language-count');
const selectedLanguage = requireElement<HTMLElement>('#selected-language');
const saveStatus = requireElement<HTMLElement>('#save-status');
const brandMark = document.querySelector<HTMLElement>('.brand-mark');
brandMark?.append(createQriwMark(document));

let settings: Settings = {
  primaryLanguage: 'en',
  selectionMode: 'icon',
  showSameLanguageIcon: false,
  excludedSites: [],
  welcomeDismissed: false,
};
let statusTimer: number | undefined;

function updateSelectedLanguage(): void {
  const language = getLanguage(settings.primaryLanguage);
  if (!language) {
    selectedLanguage.textContent = settings.primaryLanguage;
    return;
  }

  const english = document.createElement('span');
  english.textContent = language.englishName;

  const native = document.createElement('span');
  native.className = 'selected-native';
  native.lang = language.code;
  native.dir = language.rtl ? 'rtl' : 'ltr';
  native.textContent = language.nativeName;

  selectedLanguage.replaceChildren(english, native);
}

function createLanguageOption(language: Language): HTMLLabelElement {
  const label = document.createElement('label');
  label.className = 'language-option';

  const input = document.createElement('input');
  input.type = 'radio';
  input.name = 'primary-language';
  input.value = language.code;
  input.checked = language.code === settings.primaryLanguage;
  input.addEventListener('change', () => {
    if (input.checked) void chooseLanguage(language.code);
  });

  const names = document.createElement('span');
  names.className = 'language-names';

  const english = document.createElement('span');
  english.className = 'language-english';
  english.textContent = language.englishName;

  const native = document.createElement('span');
  native.className = 'language-native';
  native.lang = language.code;
  native.dir = language.rtl ? 'rtl' : 'ltr';
  native.textContent = language.nativeName;

  names.append(english, native);
  label.append(input, names);
  return label;
}

function renderLanguages(query: string): void {
  const matches = searchLanguages(query);
  languageList.replaceChildren(...matches.map(createLanguageOption));

  const trimmed = query.trim();
  languageCount.textContent =
    matches.length === 0
      ? `No languages match “${trimmed}”.`
      : trimmed
        ? `${matches.length} of ${LANGUAGES.length} languages`
        : `${LANGUAGES.length} languages`;
}

function showStatus(message: string, state: 'saved' | 'error'): void {
  saveStatus.textContent = message;
  saveStatus.dataset.state = state;

  if (statusTimer !== undefined) window.clearTimeout(statusTimer);
  statusTimer = window.setTimeout(
    () => {
      saveStatus.textContent = '';
      delete saveStatus.dataset.state;
    },
    state === 'saved' ? 1500 : 4000,
  );
}

async function chooseLanguage(code: string): Promise<void> {
  const previous = settings.primaryLanguage;
  try {
    settings = await repository.save({ primaryLanguage: code });
    updateSelectedLanguage();
    showStatus('Saved', 'saved');
  } catch {
    settings = { ...settings, primaryLanguage: previous };
    renderLanguages(searchInput.value);
    updateSelectedLanguage();
    showStatus("Couldn't save. Try again.", 'error');
  }
}

async function init(): Promise<void> {
  try {
    settings = await repository.load();
  } catch {
    showStatus("Couldn't load settings. Reload the page to try again.", 'error');
  }

  updateSelectedLanguage();
  renderLanguages('');
}

searchInput.addEventListener('input', () => {
  renderLanguages(searchInput.value);
});

searchInput.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && searchInput.value) {
    event.preventDefault();
    searchInput.value = '';
    renderLanguages('');
  }
});

void init();
