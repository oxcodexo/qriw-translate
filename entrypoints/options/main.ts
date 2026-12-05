import { browser } from 'wxt/browser';
import { createQriwMark } from '../../src/content/mark';
import { getLanguage, LANGUAGES, searchLanguages, type Language } from '../../src/language/catalog';
import { createBrowserSettingsRepository } from '../../src/settings/browser';
import { createDefaultSettings } from '../../src/settings/repository';
import { normalizeSiteEntry } from '../../src/settings/sites';
import {
  SELECTION_MODES,
  type SelectionMode,
  type Settings,
  type SettingsPatch,
} from '../../src/settings/types';
import './style.css';

const repository = createBrowserSettingsRepository();

function requireElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing options element: ${selector}`);
  return element;
}

const searchInput = requireElement<HTMLInputElement>('#language-search');
const languageList = requireElement<HTMLElement>('#language-list');
const languageCount = requireElement<HTMLElement>('#language-count');
const selectedLanguage = requireElement<HTMLElement>('#selected-language');
const modeInputs = Array.from(
  document.querySelectorAll<HTMLInputElement>('input[name="selection-mode"]'),
);
const sameLanguageToggle = requireElement<HTMLInputElement>('#same-language-toggle');
const excludedForm = requireElement<HTMLFormElement>('#excluded-form');
const excludedInput = requireElement<HTMLInputElement>('#excluded-site');
const excludedError = requireElement<HTMLElement>('#excluded-error');
const excludedList = requireElement<HTMLUListElement>('#excluded-list');
const excludedEmpty = requireElement<HTMLElement>('#excluded-empty');
const welcomeBanner = requireElement<HTMLElement>('#welcome-banner');
const welcomeDismissButton = requireElement<HTMLButtonElement>('#welcome-dismiss');
const resetButton = requireElement<HTMLButtonElement>('#reset-settings');
const resetConfirmation = requireElement<HTMLElement>('#reset-confirmation');
const resetConfirmButton = requireElement<HTMLButtonElement>('#reset-confirm');
const resetCancelButton = requireElement<HTMLButtonElement>('#reset-cancel');
const saveStatus = requireElement<HTMLElement>('#save-status');
const brandMark = document.querySelector<HTMLElement>('.brand-mark');
brandMark?.append(createQriwMark(document));

let settings: Settings = createDefaultSettings();
let statusTimer: number | undefined;
let mutationQueue: Promise<void> = Promise.resolve();

/**
 * Settings writes are read-modify-write, so they must not overlap: two quick
 * control changes would otherwise load the same snapshot and the later write
 * would clobber the earlier one.
 */
function enqueueMutation<T>(operation: () => Promise<T>): Promise<T> {
  const run = mutationQueue.then(operation, operation);
  mutationQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function createLanguageNames(
  language: Language,
  englishClass: string,
  nativeClass: string,
): DocumentFragment {
  const fragment = document.createDocumentFragment();

  const english = document.createElement('span');
  if (englishClass) english.className = englishClass;
  english.textContent = language.englishName;

  const native = document.createElement('span');
  if (nativeClass) native.className = nativeClass;
  native.lang = language.code;
  native.dir = language.rtl ? 'rtl' : 'ltr';
  native.textContent = language.nativeName;

  fragment.append(english, native);
  return fragment;
}

function updateSelectedLanguage(): void {
  const language = getLanguage(settings.primaryLanguage);
  if (!language) {
    selectedLanguage.textContent = settings.primaryLanguage;
    return;
  }

  selectedLanguage.replaceChildren(createLanguageNames(language, '', 'selected-native'));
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
  names.append(createLanguageNames(language, 'language-english', 'language-native'));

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

function renderSelectionControls(): void {
  for (const input of modeInputs) {
    input.checked = input.value === settings.selectionMode;
  }
  sameLanguageToggle.checked = settings.showSameLanguageIcon;
}

function renderWelcome(): void {
  welcomeBanner.hidden = settings.welcomeDismissed;
}

function createSiteItem(site: string): HTMLLIElement {
  const item = document.createElement('li');
  item.className = 'site-item';

  const host = document.createElement('span');
  host.className = 'site-host';
  host.textContent = site;

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'remove-site';
  remove.textContent = 'Remove';
  remove.setAttribute('aria-label', `Remove ${site} from excluded sites`);
  remove.addEventListener('click', () => {
    void removeExcludedSite(site);
  });

  item.append(host, remove);
  return item;
}

function renderExcludedSites(): void {
  excludedList.replaceChildren(...settings.excludedSites.map(createSiteItem));
  excludedEmpty.hidden = settings.excludedSites.length > 0;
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

async function savePatch(patch: SettingsPatch): Promise<boolean> {
  try {
    settings = await repository.save(patch);
    showStatus('Saved', 'saved');
    return true;
  } catch {
    showStatus("Couldn't save. Try again.", 'error');
    return false;
  }
}

async function chooseLanguage(code: string): Promise<void> {
  await enqueueMutation(async () => {
    if (await savePatch({ primaryLanguage: code })) {
      updateSelectedLanguage();
      return;
    }

    renderLanguages(searchInput.value);
    updateSelectedLanguage();
  });
}

async function chooseSelectionMode(mode: SelectionMode): Promise<void> {
  await enqueueMutation(async () => {
    if (await savePatch({ selectionMode: mode })) return;
    renderSelectionControls();
  });
}

async function toggleSameLanguage(): Promise<void> {
  const showSameLanguageIcon = sameLanguageToggle.checked;
  await enqueueMutation(async () => {
    if (await savePatch({ showSameLanguageIcon })) return;
    renderSelectionControls();
  });
}

async function dismissWelcome(): Promise<void> {
  await enqueueMutation(async () => {
    if (!(await savePatch({ welcomeDismissed: true }))) return;

    renderWelcome();
    searchInput.focus({ preventScroll: true });
  });
}

function showResetConfirmation(): void {
  resetConfirmation.hidden = false;
  resetButton.hidden = true;
  resetConfirmButton.focus();
}

function hideResetConfirmation(focusTrigger: boolean): void {
  resetConfirmation.hidden = true;
  resetButton.hidden = false;
  if (focusTrigger) resetButton.focus();
}

async function resetSettings(): Promise<void> {
  await enqueueMutation(async () => {
    let next: Settings;
    try {
      next = await repository.reset({ primaryLanguage: browser.i18n.getUILanguage() });
    } catch {
      showStatus("Couldn't reset settings. Try again.", 'error');
      return;
    }

    settings = next;
    hideResetConfirmation(true);
    updateSelectedLanguage();
    renderLanguages(searchInput.value);
    renderSelectionControls();
    renderExcludedSites();
    renderWelcome();
    showStatus('Settings reset', 'saved');
  });
}

function showExcludedError(message: string): void {
  excludedError.textContent = message;
}

async function addExcludedSite(raw: string): Promise<void> {
  await enqueueMutation(async () => {
    const site = normalizeSiteEntry(raw);
    if (!site) {
      showExcludedError('Enter a site like example.com.');
      return;
    }

    const alreadyExcluded = settings.excludedSites.some(
      (entry) => normalizeSiteEntry(entry) === site,
    );
    if (alreadyExcluded) {
      showExcludedError(`${site} is already excluded.`);
      return;
    }

    if (!(await savePatch({ excludedSites: [...settings.excludedSites, site] }))) return;

    excludedInput.value = '';
    showExcludedError('');
    renderExcludedSites();
    excludedInput.focus({ preventScroll: true });
  });
}

async function removeExcludedSite(site: string): Promise<void> {
  await enqueueMutation(async () => {
    const normalized = normalizeSiteEntry(site);
    const next = settings.excludedSites.filter((entry) => normalizeSiteEntry(entry) !== normalized);
    if (!(await savePatch({ excludedSites: next }))) return;

    showExcludedError('');
    renderExcludedSites();
  });
}

async function init(): Promise<void> {
  try {
    settings = await repository.load();
  } catch {
    showStatus("Couldn't load settings. Reload the page to try again.", 'error');
  }

  updateSelectedLanguage();
  renderLanguages('');
  renderSelectionControls();
  renderExcludedSites();
  renderWelcome();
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

for (const input of modeInputs) {
  input.addEventListener('change', () => {
    if (!input.checked) return;
    if (!SELECTION_MODES.includes(input.value as SelectionMode)) return;
    void chooseSelectionMode(input.value as SelectionMode);
  });
}

sameLanguageToggle.addEventListener('change', () => {
  void toggleSameLanguage();
});

welcomeDismissButton.addEventListener('click', () => {
  void dismissWelcome();
});

resetButton.addEventListener('click', showResetConfirmation);

resetCancelButton.addEventListener('click', () => {
  hideResetConfirmation(true);
});

resetConfirmButton.addEventListener('click', () => {
  void resetSettings();
});

resetConfirmation.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  hideResetConfirmation(true);
});

excludedInput.addEventListener('input', () => {
  if (excludedError.textContent) showExcludedError('');
});

excludedForm.addEventListener('submit', (event) => {
  event.preventDefault();
  void addExcludedSite(excludedInput.value);
});

void init();
