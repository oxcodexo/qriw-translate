import { baseLanguageCode } from '../language/code';
import { createAbortError, isAbortError, toTranslationError, TranslationError } from './errors';
import { CACHE_LIMIT, CACHE_TTL_MS, TranslationCache, translationCacheKey } from './cache';
import { createGoogleTranslationProvider } from './google-provider';
import { MAX_TEXT_LENGTH } from './limits';
import type { TranslationRequest, TranslationResult } from './types';

export const REQUEST_TIMEOUT_MS = 15_000;
export const RETRY_DELAY_MS = 250;

const MAX_ATTEMPTS = 2;

export interface TranslationService {
  translate(request: TranslationRequest, signal?: AbortSignal): Promise<TranslationResult>;
}

export type Sleep = (ms: number, signal?: AbortSignal) => Promise<void>;

export interface TranslationServiceOptions {
  fetch: typeof fetch;
  now?: () => number;
  timeoutMs?: number;
  retryDelayMs?: number;
  cacheLimit?: number;
  cacheTtlMs?: number;
  sleep?: Sleep;
}

interface AttemptSignal {
  signal: AbortSignal;
  timedOut(): boolean;
  dispose(): void;
}

function createAttemptSignal(
  callerSignal: AbortSignal | undefined,
  timeoutMs: number,
): AttemptSignal {
  const controller = new AbortController();
  let didTimeout = false;

  const timer = setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, timeoutMs);

  const onCallerAbort = (): void => {
    controller.abort();
  };

  if (callerSignal) {
    if (callerSignal.aborted) {
      controller.abort();
    } else {
      callerSignal.addEventListener('abort', onCallerAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    timedOut: () => didTimeout,
    dispose: () => {
      clearTimeout(timer);
      callerSignal?.removeEventListener('abort', onCallerAbort);
    },
  };
}

function defaultSleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(createAbortError());
  }

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      resolve();
    }, ms);

    const onAbort = (): void => {
      cleanup();
      reject(createAbortError());
    };

    const cleanup = (): void => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
    };

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function validateRequest(request: TranslationRequest): void {
  if (!request.text.trim()) {
    throw new TranslationError('empty-text');
  }
  if (request.text.length > MAX_TEXT_LENGTH) {
    throw new TranslationError('too-long');
  }
  if (!request.source.trim() || !request.target.trim()) {
    throw new TranslationError('unsupported-language');
  }
}

export function createTranslationService(options: TranslationServiceOptions): TranslationService {
  const provider = createGoogleTranslationProvider(options.fetch);
  const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS;
  const retryDelayMs = options.retryDelayMs ?? RETRY_DELAY_MS;
  const sleep = options.sleep ?? defaultSleep;
  const cache = new TranslationCache(
    options.cacheLimit ?? CACHE_LIMIT,
    options.cacheTtlMs ?? CACHE_TTL_MS,
    options.now ?? Date.now,
  );

  return {
    async translate(request, signal) {
      validateRequest(request);

      if (signal?.aborted) {
        throw createAbortError();
      }

      const normalized: TranslationRequest = {
        text: request.text,
        source: request.source.trim().toLowerCase(),
        target: request.target.trim().toLowerCase(),
      };

      if (
        normalized.source !== 'auto' &&
        baseLanguageCode(normalized.source) === baseLanguageCode(normalized.target)
      ) {
        throw new TranslationError('same-language', {
          detectedSource: normalized.source,
        });
      }

      const cacheKey = translationCacheKey(normalized);
      const cached = cache.get(cacheKey);
      if (cached) {
        if (signal?.aborted) throw createAbortError();
        return cached;
      }

      for (let attempt = 1; ; attempt += 1) {
        const attemptSignal = createAttemptSignal(signal, timeoutMs);
        try {
          const result = await provider.translate(normalized, attemptSignal.signal);

          if (
            result.detectedSource &&
            baseLanguageCode(result.detectedSource) === baseLanguageCode(normalized.target)
          ) {
            throw new TranslationError('same-language', {
              detectedSource: result.detectedSource,
            });
          }

          cache.set(cacheKey, result);
          return result;
        } catch (error) {
          if (signal?.aborted) {
            throw createAbortError();
          }
          if (attemptSignal.timedOut()) {
            throw new TranslationError('timeout');
          }

          const translationError = isAbortError(error)
            ? new TranslationError('unknown')
            : toTranslationError(error);

          if (translationError.retryable && attempt < MAX_ATTEMPTS) {
            attemptSignal.dispose();
            await sleep(retryDelayMs, signal);
            continue;
          }

          throw translationError;
        } finally {
          attemptSignal.dispose();
        }
      }
    },
  };
}
