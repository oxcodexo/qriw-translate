export const AUTO_SOURCE = 'auto';

/**
 * The language pair for one bubble. The source starts as `auto` and is
 * resolved to the provider's detection for display and swapping. The target
 * starts from the saved primary language; both overrides live only as long as
 * this state, so closing the bubble resets them.
 */
export interface BubbleLanguageState {
  source: string;
  target: string;
  detectedSource: string;
}

export interface BubbleTranslationRequest {
  text: string;
  source: string;
  target: string;
}

export function createBubbleLanguageState(target: string): BubbleLanguageState {
  return { source: AUTO_SOURCE, target, detectedSource: '' };
}

export function withSourceLanguage(
  state: BubbleLanguageState,
  source: string,
): BubbleLanguageState {
  return { ...state, source };
}

export function withTargetLanguage(
  state: BubbleLanguageState,
  target: string,
): BubbleLanguageState {
  return { ...state, target };
}

export function withDetectedSource(
  state: BubbleLanguageState,
  detectedSource: string,
): BubbleLanguageState {
  return { ...state, detectedSource };
}

/** The source language actually used by the current translation. */
export function resolvedSourceLanguage(state: BubbleLanguageState): string {
  return state.source === AUTO_SOURCE ? state.detectedSource : state.source;
}

/**
 * Builds the request for the swap action: the translation becomes the new
 * source text, and the previous target and resolved source exchange places.
 * Swapping needs both a translation and a known previous source, so it is
 * unavailable before the first successful result.
 */
export function swapTranslation(
  state: BubbleLanguageState,
  translation: string,
): BubbleTranslationRequest | null {
  const previousSource = resolvedSourceLanguage(state);
  if (!previousSource || !translation.trim()) return null;

  return {
    text: translation,
    source: state.target,
    target: previousSource,
  };
}
