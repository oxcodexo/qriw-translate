export interface TranslationRequest {
  text: string;
  source: string;
  target: string;
}

export interface DictionaryGroup {
  partOfSpeech: string;
  terms: string[];
}

export interface DefinitionGroup {
  partOfSpeech: string;
  definitions: string[];
}

export interface TranslationResult {
  translation: string;
  detectedSource: string;
  sourceRomanization?: string;
  targetRomanization?: string;
  dictionary: DictionaryGroup[];
  definitions: DefinitionGroup[];
  provider: 'google';
}

export interface TranslationProvider {
  readonly id: 'google';
  translate(request: TranslationRequest, signal: AbortSignal): Promise<TranslationResult>;
}
