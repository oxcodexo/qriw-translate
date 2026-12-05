import { getLanguage, normalizeLanguageCode, type ScriptCode } from '../language/catalog';
import { baseLanguageCode } from '../language/code';
import type { SelectionMode } from '../settings/types';
import { MAX_TEXT_LENGTH, TEXT_TOO_LONG_MESSAGE } from '../translation/limits';

export const MAX_SELECTION_LENGTH = MAX_TEXT_LENGTH;

export const SELECTION_TOO_LONG_MESSAGE = TEXT_TOO_LONG_MESSAGE;

/**
 * Everything the automatic selection behavior needs to make its decision.
 * `fromQriwUi` covers events whose composed path includes the Qriw shadow
 * host; `excluded` is true when the current frame's host is on the
 * excluded-sites list. The policy is synchronous and side-effect free: it
 * never reads storage or makes a network request.
 */
export interface SelectionContext {
  text: string;
  pageLanguage: string;
  primaryLanguage: string;
  selectionMode: SelectionMode;
  showSameLanguageIcon: boolean;
  excluded: boolean;
  fromQriwUi: boolean;
}

export type SelectionAction =
  | { type: 'ignore' }
  | { type: 'show-icon' }
  | { type: 'auto-open' }
  | { type: 'too-long'; message: string };

const SCRIPT_PATTERNS: Readonly<Record<ScriptCode, RegExp>> = {
  Latn: /\p{Script=Latin}/gu,
  Cyrl: /\p{Script=Cyrillic}/gu,
  Arab: /\p{Script=Arabic}/gu,
  Hebr: /\p{Script=Hebrew}/gu,
  Deva: /\p{Script=Devanagari}/gu,
  Beng: /\p{Script=Bengali}/gu,
  Guru: /\p{Script=Gurmukhi}/gu,
  Gujr: /\p{Script=Gujarati}/gu,
  Orya: /\p{Script=Oriya}/gu,
  Taml: /\p{Script=Tamil}/gu,
  Telu: /\p{Script=Telugu}/gu,
  Knda: /\p{Script=Kannada}/gu,
  Mlym: /\p{Script=Malayalam}/gu,
  Sinh: /\p{Script=Sinhala}/gu,
  Thai: /\p{Script=Thai}/gu,
  Laoo: /\p{Script=Lao}/gu,
  Mymr: /\p{Script=Myanmar}/gu,
  Geor: /\p{Script=Georgian}/gu,
  Armn: /\p{Script=Armenian}/gu,
  Ethi: /\p{Script=Ethiopic}/gu,
  Grek: /\p{Script=Greek}/gu,
  Hang: /\p{Script=Hangul}/gu,
  Hani: /\p{Script=Han}/gu,
  Kana: /\p{Script=Hiragana}|\p{Script=Katakana}/gu,
  Khmr: /\p{Script=Khmer}/gu,
  Mtei: /\p{Script=Meetei_Mayek}/gu,
  Thaa: /\p{Script=Thaana}/gu,
};

const SCRIPT_ENTRIES = Object.entries(SCRIPT_PATTERNS) as ReadonlyArray<[ScriptCode, RegExp]>;

/**
 * The script (or scripts, on a tie) used most often in the selection. Scripts
 * such as Han and Kana match exactly the catalog's script vocabulary, so a
 * Japanese selection is compared against both of Japanese's scripts.
 * Punctuation, digits, emoji, and other Common/Inherited characters are not
 * counted. An empty result means the selection has no recognizable script and
 * the heuristic stays conservative by showing.
 */
export function dominantScripts(text: string): ScriptCode[] {
  let highest = 0;
  const counts: Array<{ script: ScriptCode; count: number }> = [];

  for (const [script, pattern] of SCRIPT_ENTRIES) {
    const count = text.match(pattern)?.length ?? 0;
    if (count > highest) highest = count;
    counts.push({ script, count });
  }

  if (highest === 0) return [];
  return counts.filter(({ count }) => count === highest).map(({ script }) => script);
}

/**
 * The local same-language heuristic. It shows unless the page language is
 * recognized, shares a base code with the target, and the selection's
 * dominant script is a script of the target language. A tie between scripts
 * hides only when every tied script matches, keeping mixed-script selections
 * visible.
 */
export function shouldShowForLanguage(context: SelectionContext): boolean {
  if (context.showSameLanguageIcon) return true;

  const pageLanguage = normalizeLanguageCode(context.pageLanguage);
  if (!pageLanguage) return true;
  if (baseLanguageCode(pageLanguage) !== baseLanguageCode(context.primaryLanguage)) return true;

  const target = getLanguage(context.primaryLanguage);
  if (!target) return true;

  const scripts = dominantScripts(context.text);
  if (scripts.length === 0) return true;

  return !scripts.every((script) => target.scripts.includes(script));
}

/**
 * Maps a settled selection to the one automatic action. Order matters:
 * Qriw-originated events, empty selections, excluded sites, and off mode stay
 * quiet before the limit message can appear; the limit message is therefore
 * feedback for automatic behavior. Manual surfaces show the same limit
 * message without consulting this policy. Over-limit text is reported before
 * the same-language heuristic so the user always learns why nothing was sent.
 */
export function decideSelection(context: SelectionContext): SelectionAction {
  if (context.fromQriwUi) return { type: 'ignore' };

  const text = context.text.trim();
  if (!text) return { type: 'ignore' };
  if (context.excluded) return { type: 'ignore' };
  if (context.selectionMode === 'off') return { type: 'ignore' };
  if (text.length > MAX_SELECTION_LENGTH) {
    return { type: 'too-long', message: SELECTION_TOO_LONG_MESSAGE };
  }
  if (!shouldShowForLanguage({ ...context, text })) return { type: 'ignore' };

  return context.selectionMode === 'immediate' ? { type: 'auto-open' } : { type: 'show-icon' };
}
