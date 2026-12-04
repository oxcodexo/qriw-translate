import { isAbortError, TranslationError } from './errors';
import { parseGoogleResponse } from './parser';
import type { TranslationProvider, TranslationRequest } from './types';

export const GOOGLE_TRANSLATE_ENDPOINT = 'https://translate.googleapis.com/translate_a/single';

/**
 * The fixed, unofficial Google endpoint. It is the only v1 provider and is
 * never user-configurable.
 */
export function createGoogleTranslationProvider(fetchImpl: typeof fetch): TranslationProvider {
  return {
    id: 'google',
    async translate(request: TranslationRequest, signal: AbortSignal) {
      const body = new URLSearchParams();
      body.set('client', 'gtx');
      body.set('sl', request.source);
      body.set('tl', request.target);
      body.append('dt', 't');
      body.append('dt', 'bd');
      body.append('dt', 'md');
      body.append('dt', 'rm');
      body.set('q', request.text);

      let response: Response;
      try {
        response = await fetchImpl(GOOGLE_TRANSLATE_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          },
          body,
          signal,
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
        });
      } catch (error) {
        if (isAbortError(error)) throw error;
        throw new TranslationError('network', { retryable: true });
      }

      if (response.status === 429) {
        throw new TranslationError('rate-limit');
      }
      if (response.status === 400) {
        throw new TranslationError('unsupported-language');
      }
      if (response.status >= 500) {
        throw new TranslationError('network', { retryable: true });
      }
      if (!response.ok) {
        throw new TranslationError('malformed-response');
      }

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new TranslationError('malformed-response');
      }

      return parseGoogleResponse(payload, request.source === 'auto' ? '' : request.source);
    },
  };
}
