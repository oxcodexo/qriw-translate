import { describe, expect, it, vi } from 'vitest';
import { createAbortError, TranslationError } from './errors';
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
import type { TranslationService } from './service';
import type { TranslationResult } from './types';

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

function fakeService(translate: TranslationService['translate']): TranslationService {
  return { translate };
}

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
    const translate = vi.fn(async () => result);
    const service = fakeService(translate);
    const { runtime, send } = createRuntime();
    registerTranslationMessageHandler({ service, runtime });

    const response = await send({
      type: TRANSLATE_REQUEST,
      requestId: 'req-1',
      text: 'Hello',
      source: 'auto',
      target: 'ar',
    });

    expect(response).toEqual({
      type: TRANSLATION_RESPONSE,
      requestId: 'req-1',
      ok: true,
      result,
    });
    expect(translate).toHaveBeenCalledWith(
      { text: 'Hello', source: 'auto', target: 'ar' },
      expect.any(AbortSignal),
    );
  });

  it('ignores malformed messages without calling the service', async () => {
    const translate = vi.fn(async () => result);
    const service = fakeService(translate);
    const { runtime, send } = createRuntime();
    registerTranslationMessageHandler({ service, runtime });

    const response = await send({ type: TRANSLATE_REQUEST });

    expect(response).toBeUndefined();
    expect(translate).not.toHaveBeenCalled();
  });

  it('rejects text over 5,000 characters without calling the service', async () => {
    const translate = vi.fn(async () => result);
    const service = fakeService(translate);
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
    expect(translate).not.toHaveBeenCalled();
  });

  it('returns the mapped error without a stack trace', async () => {
    const translate = vi.fn(async () => {
      throw new TranslationError('rate-limit');
    });
    const service = fakeService(translate);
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
    expect(JSON.stringify(response)).not.toContain('stack');
  });

  it('aborts the in-flight request when a cancel message arrives', async () => {
    let receivedSignal: AbortSignal | undefined;
    const translate = vi.fn(
      (_request: unknown, signal: AbortSignal) =>
        new Promise<TranslationResult>((_resolve, reject) => {
          receivedSignal = signal;
          signal.addEventListener('abort', () => reject(createAbortError()), {
            once: true,
          });
        }),
    );
    const service = fakeService(translate);
    const { runtime, send } = createRuntime();
    registerTranslationMessageHandler({ service, runtime });

    const pending = send({
      type: TRANSLATE_REQUEST,
      requestId: 'req-1',
      text: 'Hello',
      source: 'auto',
      target: 'ar',
    });
    await Promise.resolve();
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
