import {
  createAbortError,
  isAbortError,
  toTranslationError,
  TRANSLATION_ERROR_CODES,
  TranslationError,
  type TranslationErrorCode,
} from './errors';
import { MAX_TEXT_LENGTH } from './limits';
import type { TranslationService } from './service';
import type { TranslationRequest, TranslationResult } from './types';

export const TRANSLATE_REQUEST = 'qriw:translate' as const;
export const CANCEL_REQUEST = 'qriw:cancel' as const;
export const TRANSLATION_RESPONSE = 'qriw:translation-response' as const;

export interface TranslateMessage extends TranslationRequest {
  type: typeof TRANSLATE_REQUEST;
  requestId: string;
}

export interface CancelMessage {
  type: typeof CANCEL_REQUEST;
  requestId: string;
}

export type TranslationRequestMessage = TranslateMessage | CancelMessage;

export interface WireTranslationError {
  code: TranslationErrorCode;
  message: string;
  detectedSource?: string;
}

export interface TranslationSuccessResponse {
  type: typeof TRANSLATION_RESPONSE;
  requestId: string;
  ok: true;
  result: TranslationResult;
}

export interface TranslationFailureResponse {
  type: typeof TRANSLATION_RESPONSE;
  requestId: string;
  ok: false;
  error: WireTranslationError;
}

export type TranslationResponse = TranslationSuccessResponse | TranslationFailureResponse;

export interface MessageRuntime {
  onMessage: {
    addListener(
      listener: (
        message: unknown,
        sender: unknown,
        sendResponse: (response: TranslationResponse) => void,
      ) => boolean | void,
    ): void;
  };
}

export interface TranslationMessageHandlerOptions {
  service: TranslationService;
  runtime: MessageRuntime;
}

export interface TranslationClient {
  translate(request: TranslationRequest, signal?: AbortSignal): Promise<TranslationResult>;
}

export interface TranslationClientOptions {
  sendMessage: (message: TranslationRequestMessage) => Promise<unknown>;
  createRequestId?: () => string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isWireError(value: unknown): value is WireTranslationError {
  if (!isRecord(value)) return false;
  if (
    typeof value.code !== 'string' ||
    !TRANSLATION_ERROR_CODES.includes(value.code as TranslationErrorCode)
  ) {
    return false;
  }
  if (typeof value.message !== 'string') return false;
  return value.detectedSource === undefined || typeof value.detectedSource === 'string';
}

function isTranslationResult(value: unknown): value is TranslationResult {
  if (!isRecord(value)) return false;
  return (
    typeof value.translation === 'string' &&
    typeof value.detectedSource === 'string' &&
    value.provider === 'google' &&
    Array.isArray(value.dictionary) &&
    Array.isArray(value.definitions)
  );
}

export function parseTranslationRequestMessage(value: unknown): TranslationRequestMessage | null {
  if (!isRecord(value)) return null;

  const requestId = value.requestId;
  if (typeof requestId !== 'string' || requestId.length === 0 || requestId.length > 128) {
    return null;
  }

  if (value.type === CANCEL_REQUEST) {
    return { type: CANCEL_REQUEST, requestId };
  }

  if (value.type !== TRANSLATE_REQUEST) return null;

  const { text, source, target } = value;
  if (typeof text !== 'string' || typeof source !== 'string' || typeof target !== 'string') {
    return null;
  }
  if (!source.trim() || !target.trim() || source.length > 35 || target.length > 35) {
    return null;
  }

  return { type: TRANSLATE_REQUEST, requestId, text, source, target };
}

export function parseTranslationResponse(value: unknown): TranslationResponse | null {
  if (!isRecord(value) || value.type !== TRANSLATION_RESPONSE) return null;
  if (typeof value.requestId !== 'string' || value.requestId.length === 0) return null;

  if (value.ok === true) {
    if (!isTranslationResult(value.result)) return null;
    return {
      type: TRANSLATION_RESPONSE,
      requestId: value.requestId,
      ok: true,
      result: value.result,
    };
  }

  if (value.ok === false) {
    if (!isWireError(value.error)) return null;
    return {
      type: TRANSLATION_RESPONSE,
      requestId: value.requestId,
      ok: false,
      error: value.error,
    };
  }

  return null;
}

export function toWireError(error: unknown): WireTranslationError {
  const translationError = toTranslationError(error);
  return {
    code: translationError.code,
    message: translationError.message,
    ...(translationError.detectedSource ? { detectedSource: translationError.detectedSource } : {}),
  };
}

function respond(
  sendResponse: (response: TranslationResponse) => void,
  response: TranslationResponse,
): void {
  try {
    sendResponse(response);
  } catch {
    // The message channel closed before the background could reply.
  }
}

/**
 * The background side of the typed translation protocol. It validates the
 * message shape and text length, owns cancellation, and never forwards page
 * context to the provider.
 */
export function registerTranslationMessageHandler({
  service,
  runtime,
}: TranslationMessageHandlerOptions): void {
  const active = new Map<string, AbortController>();

  runtime.onMessage.addListener((message, _sender, sendResponse) => {
    const parsed = parseTranslationRequestMessage(message);
    if (!parsed) return false;

    if (parsed.type === CANCEL_REQUEST) {
      active.get(parsed.requestId)?.abort();
      active.delete(parsed.requestId);
      return false;
    }

    if (parsed.text.length > MAX_TEXT_LENGTH) {
      respond(sendResponse, {
        type: TRANSLATION_RESPONSE,
        requestId: parsed.requestId,
        ok: false,
        error: toWireError(new TranslationError('too-long')),
      });
      return false;
    }

    const controller = new AbortController();
    active.set(parsed.requestId, controller);

    void service
      .translate(
        { text: parsed.text, source: parsed.source, target: parsed.target },
        controller.signal,
      )
      .then((result) => {
        respond(sendResponse, {
          type: TRANSLATION_RESPONSE,
          requestId: parsed.requestId,
          ok: true,
          result,
        });
      })
      .catch((error: unknown) => {
        respond(sendResponse, {
          type: TRANSLATION_RESPONSE,
          requestId: parsed.requestId,
          ok: false,
          error: toWireError(error),
        });
      })
      .finally(() => {
        if (active.get(parsed.requestId) === controller) {
          active.delete(parsed.requestId);
        }
      });

    return true;
  });
}

function raceWithAbort<T>(promise: Promise<T>, signal: AbortSignal | undefined): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(createAbortError());

  return new Promise<T>((resolve, reject) => {
    const onAbort = (): void => {
      cleanup();
      reject(createAbortError());
    };

    const cleanup = (): void => {
      signal.removeEventListener('abort', onAbort);
    };

    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (value) => {
        cleanup();
        resolve(value);
      },
      (error: unknown) => {
        cleanup();
        reject(error);
      },
    );
  });
}

function defaultRequestId(): string {
  const values = new Uint32Array(2);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(values);
    return `qriw-${(values[0] ?? 0).toString(36)}-${(values[1] ?? 0).toString(36)}`;
  }
  return `qriw-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

/**
 * The content-side client. Every request has a request id so a late response
 * can never be mistaken for the current one, and cancelling sends a cancel
 * message to abort the background request.
 */
export function createTranslationClient(options: TranslationClientOptions): TranslationClient {
  const createRequestId = options.createRequestId ?? defaultRequestId;

  return {
    async translate(request, signal) {
      if (signal?.aborted) throw createAbortError();

      const requestId = createRequestId();
      const message: TranslateMessage = {
        type: TRANSLATE_REQUEST,
        requestId,
        text: request.text,
        source: request.source,
        target: request.target,
      };

      const onAbort = (): void => {
        void options.sendMessage({ type: CANCEL_REQUEST, requestId }).catch(() => undefined);
      };
      signal?.addEventListener('abort', onAbort, { once: true });

      try {
        let raw: unknown;
        try {
          raw = await raceWithAbort(options.sendMessage(message), signal);
        } catch (error) {
          if (signal?.aborted || isAbortError(error)) {
            throw createAbortError();
          }
          throw new TranslationError('network');
        }

        if (signal?.aborted) throw createAbortError();

        const response = parseTranslationResponse(raw);
        if (!response || response.requestId !== requestId) {
          throw new TranslationError('malformed-response');
        }

        if (!response.ok) {
          throw new TranslationError(response.error.code, {
            ...(response.error.detectedSource
              ? { detectedSource: response.error.detectedSource }
              : {}),
          });
        }

        return response.result;
      } finally {
        signal?.removeEventListener('abort', onAbort);
      }
    },
  };
}
