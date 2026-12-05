import { describe, expect, it } from 'vitest';
import {
  decideSelection,
  MAX_SELECTION_LENGTH,
  SELECTION_TOO_LONG_MESSAGE,
  type SelectionAction,
  type SelectionContext,
} from './selection-policy';

function context(overrides: Partial<SelectionContext> = {}): SelectionContext {
  return {
    text: 'Bonjour le monde',
    pageLanguage: 'fr',
    primaryLanguage: 'en',
    selectionMode: 'icon',
    showSameLanguageIcon: false,
    excluded: false,
    fromQriwUi: false,
    ...overrides,
  };
}

const TOO_LONG = 'a'.repeat(MAX_SELECTION_LENGTH + 1);
const AT_LIMIT = 'a'.repeat(MAX_SELECTION_LENGTH);

interface PolicyCase {
  name: string;
  context: Partial<SelectionContext>;
  expected: SelectionAction;
}

const cases: PolicyCase[] = [
  {
    name: 'ignores an empty selection',
    context: { text: '' },
    expected: { type: 'ignore' },
  },
  {
    name: 'ignores a whitespace-only selection',
    context: { text: ' \n\t ' },
    expected: { type: 'ignore' },
  },
  {
    name: 'ignores events that originate inside the Qriw UI',
    context: { fromQriwUi: true },
    expected: { type: 'ignore' },
  },
  {
    name: 'ignores automatic behavior on excluded sites in icon mode',
    context: { excluded: true },
    expected: { type: 'ignore' },
  },
  {
    name: 'ignores automatic behavior on excluded sites in immediate mode',
    context: { selectionMode: 'immediate', excluded: true },
    expected: { type: 'ignore' },
  },
  {
    name: 'does nothing automatically in off mode',
    context: { selectionMode: 'off' },
    expected: { type: 'ignore' },
  },
  {
    name: 'shows the limit message for an over-limit selection in icon mode',
    context: { text: TOO_LONG },
    expected: { type: 'too-long', message: SELECTION_TOO_LONG_MESSAGE },
  },
  {
    name: 'shows the limit message for an over-limit selection in immediate mode',
    context: { text: TOO_LONG, selectionMode: 'immediate' },
    expected: { type: 'too-long', message: SELECTION_TOO_LONG_MESSAGE },
  },
  {
    name: 'stays quiet for an over-limit selection on an excluded site',
    context: { text: TOO_LONG, excluded: true },
    expected: { type: 'ignore' },
  },
  {
    name: 'stays quiet for an over-limit selection in off mode',
    context: { text: TOO_LONG, selectionMode: 'off' },
    expected: { type: 'ignore' },
  },
  {
    name: 'accepts a selection exactly at the character limit',
    context: { text: AT_LIMIT },
    expected: { type: 'show-icon' },
  },
  {
    name: 'shows the icon for a different page language',
    context: { pageLanguage: 'fr', primaryLanguage: 'en' },
    expected: { type: 'show-icon' },
  },
  {
    name: 'hides the icon when the page and target share a language and script',
    context: { pageLanguage: 'en', primaryLanguage: 'en', text: 'Hello world' },
    expected: { type: 'ignore' },
  },
  {
    name: 'treats a regional page language as the same base language',
    context: { pageLanguage: 'en-US', primaryLanguage: 'en', text: 'Hello world' },
    expected: { type: 'ignore' },
  },
  {
    name: 'shows the icon when the page language is missing',
    context: { pageLanguage: '', primaryLanguage: 'en', text: 'Hello world' },
    expected: { type: 'show-icon' },
  },
  {
    name: 'shows the icon when the page language is unrecognized',
    context: { pageLanguage: 'xx', primaryLanguage: 'en', text: 'Hello world' },
    expected: { type: 'show-icon' },
  },
  {
    name: 'shows the icon when the same-language toggle is on',
    context: {
      pageLanguage: 'en',
      primaryLanguage: 'en',
      showSameLanguageIcon: true,
      text: 'Hello world',
    },
    expected: { type: 'show-icon' },
  },
  {
    name: 'shows the icon for a different-script selection on a same-language page',
    context: { pageLanguage: 'en', primaryLanguage: 'en', text: 'مرحبا' },
    expected: { type: 'show-icon' },
  },
  {
    name: 'shows the icon for a Japanese selection on an English page',
    context: { pageLanguage: 'en', primaryLanguage: 'en', text: 'こんにちは' },
    expected: { type: 'show-icon' },
  },
  {
    name: 'hides the icon for a Japanese selection on a Japanese page',
    context: { pageLanguage: 'ja', primaryLanguage: 'ja', text: 'こんにちは世界' },
    expected: { type: 'ignore' },
  },
  {
    name: 'hides the icon for Chinese across regional target variants',
    context: { pageLanguage: 'zh-TW', primaryLanguage: 'zh-CN', text: '你好世界' },
    expected: { type: 'ignore' },
  },
  {
    name: 'hides the icon for a Latin-script Serbian selection',
    context: { pageLanguage: 'sr', primaryLanguage: 'sr', text: 'Zdravo svete' },
    expected: { type: 'ignore' },
  },
  {
    name: 'hides the icon for a Cyrillic-script Serbian selection',
    context: { pageLanguage: 'sr', primaryLanguage: 'sr', text: 'Здраво свете' },
    expected: { type: 'ignore' },
  },
  {
    name: 'shows the icon when the selection has no recognizable script',
    context: { pageLanguage: 'en', primaryLanguage: 'en', text: '12345 !!!' },
    expected: { type: 'show-icon' },
  },
  {
    name: 'shows the icon when a mixed selection is not dominated by the target script',
    context: { pageLanguage: 'ar', primaryLanguage: 'ar', text: 'hello world مرحبا' },
    expected: { type: 'show-icon' },
  },
  {
    name: 'hides the icon when a mixed selection is dominated by the target script',
    context: { pageLanguage: 'ar', primaryLanguage: 'ar', text: 'مرحبا بالعالم hello' },
    expected: { type: 'ignore' },
  },
  {
    name: 'auto-opens for a different-language selection in immediate mode',
    context: { pageLanguage: 'fr', primaryLanguage: 'en', selectionMode: 'immediate' },
    expected: { type: 'auto-open' },
  },
  {
    name: 'does not auto-open on a same-language page',
    context: { pageLanguage: 'en', primaryLanguage: 'en', selectionMode: 'immediate' },
    expected: { type: 'ignore' },
  },
  {
    name: 'auto-opens on a same-language page when the toggle is on',
    context: {
      pageLanguage: 'en',
      primaryLanguage: 'en',
      selectionMode: 'immediate',
      showSameLanguageIcon: true,
    },
    expected: { type: 'auto-open' },
  },
  {
    name: 'does not show an icon in off mode even for another language',
    context: { pageLanguage: 'fr', primaryLanguage: 'en', selectionMode: 'off' },
    expected: { type: 'ignore' },
  },
];

describe('selection policy', () => {
  it.each(cases)('$name', ({ context: overrides, expected }) => {
    expect(decideSelection(context(overrides))).toEqual(expected);
  });
});
