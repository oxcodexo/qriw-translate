import { describe, expect, it } from 'vitest';
import { ENGLISH_PHRASE_TO_FRENCH } from './fixtures';
import {
  CANCEL_REQUEST,
  createTranslationClient,
  parseTranslationRequestMessage,
  registerTranslationMessageHandler,
  TRANSLATE_REQUEST,
  TRANSLATION_RESPONSE,
  type MessageRuntime,
  type TranslationRequestMessage,
  type TranslationResponse,
} from './messaging';
import { createTranslationService } from './service';
import type { TranslationResult } from './types';

interface FetchCall {
  url: string;
  init: RequestInit;
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function fakeFetch(handler: (call: FetchCall) => Promise<Response>): {
  fetch: typeof fetch;
  calls: FetchCall[];
} {
  const calls: FetchCall[] = [];
  const fetchImpl = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const call = { url: String(input), init: init ?? {} };
    calls.push(call);
    return handler(call);
  };
  return { fetch: fetchImpl as typeof fetch, calls };
}

type Listener = (
  message: unknown,
  sender: unknown,
  sendResponse: (response: TranslationResponse) => void,
) => boolean | void;

function createRuntime(): {
  runtime: MessageRuntime;
  send(message: unknown): Promise<TranslationResponse | undefined>;
} {
  let listener: Listener | null = null;
  return {
    runtime: {
      onMessage: {
        addListener: (next: Listener) => {
          listener = next;
        },
      },
    },
    send: (message: unknown) =>
      new Promise((resolve) => {
        const handled = listener?.(message, {}, resolve);
        if (handled !== true) resolve(undefined);
      }),
  };
}

const result: TranslationResult = {
  translation: 'مرحبًا',
  detectedSource: 'en',
  dictionary: [],
  definitions: [],
  provider: 'google',
};

describe('parseTranslationRequestMessage', () => {
  it('accepts translate and cancel messages with a request id', () => {
    expect(
      parseTranslationRequestMessage({
        type: TRANSLATE_REQUEST,
        requestId: 'req-1',
        text: 'Hello',
        source: 'auto',
        target: 'ar',
      }),
    ).toEqual({
      type: TRANSLATE_REQUEST,
      requestId: 'req-1',
      text: 'Hello',
      source: 'auto',
      target: 'ar',
    });

    expect(parseTranslationRequestMessage({ type: 'qriw:cancel', requestId: 'req-1' })).toEqual({
      type: 'qriw:cancel',
      requestId: 'req-1',
    });
  });

  it('rejects malformed messages', () => {
    expect(parseTranslationRequestMessage(null)).toBeNull();
    expect(parseTranslationRequestMessage('hello')).toBeNull();
    expect(parseTranslationRequestMessage({ type: TRANSLATE_REQUEST })).toBeNull();
    expect(
      parseTranslationRequestMessage({
        type: TRANSLATE_REQUEST,
        requestId: '',
        text: 'Hello',
        source: 'auto',
        target: 'ar',
      }),
    ).toBeNull();
    expect(
      parseTranslationRequestMessage({
        type: TRANSLATE_REQUEST,
        requestId: 'req-1',
        text: 42,
        source: 'auto',
        target: 'ar',
      }),
    ).toBeNull();
  });
});

describe('translation message handler', () => {
  it('responds with the result and the same request id', async () => {
    const text = 'The quick brown fox jumps over the lazy dog.';
    const { fetch, calls } = fakeFetch(async () => jsonResponse(ENGLISH_PHRASE_TO_FRENCH));
    const service = createTranslationService({ fetch });
    const { runtime, send } = createRuntime();
    registerTranslationMessageHandler({ service, runtime });

    const response = await send({
      type: TRANSLATE_REQUEST,
      requestId: 'req-1',
      text,
      source: 'auto',
      target: 'fr',
    });

    expect(response).toMatchObject({
      type: TRANSLATION_RESPONSE,
      requestId: 'req-1',
      ok: true,
      result: {
        translation: 'Le renard brun rapide saute par-dessus le chien paresseux.',
        detectedSource: 'en',
        provider: 'google',
      },
    });
    expect(calls).toHaveLength(1);
    const body = new URLSearchParams(String(calls[0]?.init.body));
    expect(body.get('q')).toBe(text);
    expect(body.get('sl')).toBe('auto');
    expect(body.get('tl')).toBe('fr');
  });

  it('ignores malformed messages without calling the provider', async () => {
    const { fetch, calls } = fakeFetch(async () => jsonResponse(ENGLISH_PHRASE_TO_FRENCH));
    const service = createTranslationService({ fetch });
    const { runtime, send } = createRuntime();
    registerTranslationMessageHandler({ service, runtime });

    const response = await send({ type: TRANSLATE_REQUEST });

    expect(response).toBeUndefined();
    expect(calls).toHaveLength(0);
  });

  it('rejects text over 5,000 characters without calling the provider', async () => {
    const { fetch, calls } = fakeFetch(async () => jsonResponse(ENGLISH_PHRASE_TO_FRENCH));
    const service = createTranslationService({ fetch });
    const { runtime, send } = createRuntime();
    registerTranslationMessageHandler({ service, runtime });

    const response = await send({
      type: TRANSLATE_REQUEST,
      requestId: 'req-1',
      text: 'a'.repeat(5001),
      source: 'auto',
      target: 'ar',
    });

    expect(response).toMatchObject({
      type: TRANSLATION_RESPONSE,
      requestId: 'req-1',
      ok: false,
      error: {
        code: 'too-long',
        message: 'Selection is too long (max 5,000 characters).',
      },
    });
    expect(calls).toHaveLength(0);
  });

  it('returns the mapped error without a stack trace', async () => {
    const { fetch, calls } = fakeFetch(async () => new Response('', { status: 429 }));
    const service = createTranslationService({ fetch });
    const { runtime, send } = createRuntime();
    registerTranslationMessageHandler({ service, runtime });

    const response = await send({
      type: TRANSLATE_REQUEST,
      requestId: 'req-1',
      text: 'Hello',
      source: 'auto',
      target: 'ar',
    });

    expect(response).toMatchObject({
      type: TRANSLATION_RESPONSE,
      requestId: 'req-1',
      ok: false,
      error: {
        code: 'rate-limit',
        message: 'Google is rate-limiting Qriw. Wait a moment and try again.',
      },
    });
    expect(calls).toHaveLength(1);
    expect(JSON.stringify(response)).not.toContain('stack');
  });

  it('aborts the in-flight request when a cancel message arrives', async () => {
    let receivedSignal: AbortSignal | undefined;
    const { fetch } = fakeFetch(
      ({ init }) =>
        new Promise<Response>((_resolve, reject) => {
          receivedSignal = init.signal ?? undefined;
          init.signal?.addEventListener(
            'abort',
            () => reject(new DOMException('Aborted', 'AbortError')),
            { once: true },
          );
        }),
    );
    const service = createTranslationService({ fetch });
    const { runtime, send } = createRuntime();
    registerTranslationMessageHandler({ service, runtime });

    const pending = send({
      type: TRANSLATE_REQUEST,
      requestId: 'req-1',
      text: 'Hello',
      source: 'auto',
      target: 'ar',
    });
    expect(receivedSignal?.aborted).toBe(false);

    await send({ type: CANCEL_REQUEST, requestId: 'req-1' });
    expect(receivedSignal?.aborted).toBe(true);

    const response = await pending;
    expect(response).toMatchObject({ ok: false });
  });
});

describe('translation client', () => {
  it('sends a typed request and returns the matching result', async () => {
    const messages: TranslationRequestMessage[] = [];
    const client = createTranslationClient({
      createRequestId: () => 'req-1',
      sendMessage: async (message) => {
        messages.push(message);
        return {
          type: TRANSLATION_RESPONSE,
          requestId: 'req-1',
          ok: true,
          result,
        };
      },
    });

    const translated = await client.translate({
      text: 'Hello',
      source: 'auto',
      target: 'ar',
    });

    expect(translated).toEqual(result);
    expect(messages).toEqual([
      {
        type: TRANSLATE_REQUEST,
        requestId: 'req-1',
        text: 'Hello',
        source: 'auto',
        target: 'ar',
      },
    ]);
  });

  it('ignores a response with a different request id', async () => {
    const client = createTranslationClient({
      createRequestId: () => 'req-1',
      sendMessage: async () => ({
        type: TRANSLATION_RESPONSE,
        requestId: 'req-older',
        ok: true,
        result,
      }),
    });

    await expect(
      client.translate({ text: 'Hello', source: 'auto', target: 'ar' }),
    ).rejects.toMatchObject({
      code: 'malformed-response',
      message: 'The translation service returned an unexpected response.',
    });
  });

  it('sends a cancel message and rejects when aborted', async () => {
    const messages: TranslationRequestMessage[] = [];
    const client = createTranslationClient({
      createRequestId: () => 'req-1',
      sendMessage: async (message) => {
        messages.push(message);
        if (message.type === CANCEL_REQUEST) return undefined;
        return new Promise<never>(() => {});
      },
    });
    const controller = new AbortController();

    const pending = client.translate(
      { text: 'Hello', source: 'auto', target: 'ar' },
      controller.signal,
    );
    controller.abort();

    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    expect(messages).toContainEqual({
      type: CANCEL_REQUEST,
      requestId: 'req-1',
    });
  });

  it('maps a messaging failure to the network message', async () => {
    const client = createTranslationClient({
      createRequestId: () => 'req-1',
      sendMessage: async () => {
        throw new Error('No receiving end');
      },
    });

    await expect(
      client.translate({ text: 'Hello', source: 'auto', target: 'ar' }),
    ).rejects.toMatchObject({
      code: 'network',
      message: "Couldn't reach the translation service. Check your connection.",
    });
  });
});
