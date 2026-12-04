import { describe, expect, it, vi } from 'vitest';
import { TranslationError } from './errors';
import { ENGLISH_PHRASE_TO_FRENCH } from './fixtures';
import { GOOGLE_TRANSLATE_ENDPOINT } from './google-provider';
import { createTranslationService } from './service';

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

async function captureError(promise: Promise<unknown>): Promise<TranslationError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof TranslationError) return error;
    throw error;
  }
  throw new Error('Expected the translation to fail.');
}

async function captureAnyError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('Expected the translation to fail.');
}

describe('translation service', () => {
  it('posts only the text and languages to the fixed endpoint', async () => {
    const { fetch, calls } = fakeFetch(async () => jsonResponse(ENGLISH_PHRASE_TO_FRENCH));
    const service = createTranslationService({ fetch });
    const text = 'The quick brown fox jumps over the lazy dog.';

    const result = await service.translate({ text, source: 'auto', target: 'fr' });

    expect(calls).toHaveLength(1);
    const call = calls[0];
    expect(call?.url).toBe(GOOGLE_TRANSLATE_ENDPOINT);
    expect(call?.init.method).toBe('POST');

    const body = new URLSearchParams(String(call?.init.body));
    expect(Array.from(body.keys())).toEqual(['client', 'sl', 'tl', 'dt', 'dt', 'dt', 'dt', 'q']);
    expect(body.get('client')).toBe('gtx');
    expect(body.get('sl')).toBe('auto');
    expect(body.get('tl')).toBe('fr');
    expect(body.getAll('dt')).toEqual(['t', 'bd', 'md', 'rm']);
    expect(body.get('q')).toBe(text);

    expect(result).toMatchObject({
      translation: 'Le renard brun rapide saute par-dessus le chien paresseux.',
      detectedSource: 'en',
      provider: 'google',
    });
  });

  it('maps HTTP 429 to the rate-limit message without retrying', async () => {
    const { fetch, calls } = fakeFetch(async () => new Response('', { status: 429 }));
    const service = createTranslationService({ fetch });

    const error = await captureError(
      service.translate({ text: 'Hello', source: 'auto', target: 'ar' }),
    );

    expect(error.code).toBe('rate-limit');
    expect(error.message).toBe('Google is rate-limiting Qriw. Wait a moment and try again.');
    expect(calls).toHaveLength(1);
  });

  it('maps an unsupported language response without retrying', async () => {
    const { fetch, calls } = fakeFetch(async () => new Response('', { status: 400 }));
    const service = createTranslationService({ fetch });

    const error = await captureError(
      service.translate({ text: 'Hello', source: 'auto', target: 'zz' }),
    );

    expect(error.code).toBe('unsupported-language');
    expect(error.message).toBe("This language isn't supported by the current provider.");
    expect(calls).toHaveLength(1);
  });

  it('maps malformed JSON to an unexpected-response message', async () => {
    const { fetch, calls } = fakeFetch(
      async () =>
        new Response('not json', {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    );
    const service = createTranslationService({ fetch });

    const error = await captureError(
      service.translate({ text: 'Hello', source: 'auto', target: 'ar' }),
    );

    expect(error.code).toBe('malformed-response');
    expect(error.message).toBe('The translation service returned an unexpected response.');
    expect(calls).toHaveLength(1);
  });

  it('rejects empty text without sending a request', async () => {
    const { fetch, calls } = fakeFetch(async () => jsonResponse(ENGLISH_PHRASE_TO_FRENCH));
    const service = createTranslationService({ fetch });

    const error = await captureError(
      service.translate({ text: '   ', source: 'auto', target: 'ar' }),
    );

    expect(error.code).toBe('empty-text');
    expect(error.message).toBe('');
    expect(calls).toHaveLength(0);
  });

  it('rejects text over 5,000 characters without sending a request', async () => {
    const { fetch, calls } = fakeFetch(async () => jsonResponse(ENGLISH_PHRASE_TO_FRENCH));
    const service = createTranslationService({ fetch });

    const error = await captureError(
      service.translate({ text: 'a'.repeat(5001), source: 'auto', target: 'ar' }),
    );

    expect(error.code).toBe('too-long');
    expect(error.message).toBe('Selection is too long (max 5,000 characters).');
    expect(calls).toHaveLength(0);
  });

  it('rejects an explicit source that equals the target without sending a request', async () => {
    const { fetch, calls } = fakeFetch(async () => jsonResponse(ENGLISH_PHRASE_TO_FRENCH));
    const service = createTranslationService({ fetch });

    const error = await captureError(
      service.translate({ text: 'Hello', source: 'en', target: 'en' }),
    );

    expect(error.code).toBe('same-language');
    expect(error.message).toBe('This text is already in English.');
    expect(calls).toHaveLength(0);
  });

  it('rejects a detected source that equals the target', async () => {
    const { fetch, calls } = fakeFetch(async () =>
      jsonResponse([
        [['Hello', 'Hello', null, null, 5]],
        null,
        'en',
        null,
        null,
        null,
        1,
        [],
        [['en'], null, [1], ['en']],
      ]),
    );
    const service = createTranslationService({ fetch });

    const error = await captureError(
      service.translate({ text: 'Hello', source: 'auto', target: 'en' }),
    );

    expect(error.code).toBe('same-language');
    expect(error.message).toBe('This text is already in English.');
    expect(calls).toHaveLength(1);
  });

  it('rejects an explicit source that shares the target base code without sending a request', async () => {
    const { fetch, calls } = fakeFetch(async () => jsonResponse(ENGLISH_PHRASE_TO_FRENCH));
    const service = createTranslationService({ fetch });

    const error = await captureError(
      service.translate({ text: 'Hello', source: 'en-US', target: 'en' }),
    );

    expect(error.code).toBe('same-language');
    expect(error.message).toBe('This text is already in English.');
    expect(calls).toHaveLength(0);
  });

  it('rejects a detected source that shares the target base code', async () => {
    const { fetch, calls } = fakeFetch(async () =>
      jsonResponse([[['Hello', 'Hello', null, null, 5]], null, 'en-US']),
    );
    const service = createTranslationService({ fetch });

    const error = await captureError(
      service.translate({ text: 'Hello', source: 'auto', target: 'en' }),
    );

    expect(error.code).toBe('same-language');
    expect(error.message).toBe('This text is already in English.');
    expect(calls).toHaveLength(1);
  });

  it('retries once for a transient network error and succeeds', async () => {
    let attempt = 0;
    const delays: number[] = [];
    const { fetch, calls } = fakeFetch(async () => {
      attempt += 1;
      if (attempt === 1) throw new TypeError('Failed to fetch');
      return jsonResponse(ENGLISH_PHRASE_TO_FRENCH);
    });
    const service = createTranslationService({
      fetch,
      sleep: async (ms) => {
        delays.push(ms);
      },
    });

    const result = await service.translate({
      text: 'The quick brown fox jumps over the lazy dog.',
      source: 'auto',
      target: 'fr',
    });

    expect(calls).toHaveLength(2);
    expect(delays).toEqual([250]);
    expect(result.translation).toBe('Le renard brun rapide saute par-dessus le chien paresseux.');
  });

  it('maps a persistent network failure after one retry', async () => {
    const { fetch, calls } = fakeFetch(async () => {
      throw new TypeError('Failed to fetch');
    });
    const service = createTranslationService({ fetch, sleep: async () => {} });

    const error = await captureError(
      service.translate({ text: 'Hello', source: 'auto', target: 'ar' }),
    );

    expect(error.code).toBe('network');
    expect(error.message).toBe("Couldn't reach the translation service. Check your connection.");
    expect(calls).toHaveLength(2);
  });

  it('retries a 5xx response once', async () => {
    let attempt = 0;
    const { fetch, calls } = fakeFetch(async () => {
      attempt += 1;
      return attempt === 1
        ? new Response('', { status: 503 })
        : jsonResponse(ENGLISH_PHRASE_TO_FRENCH);
    });
    const service = createTranslationService({ fetch, sleep: async () => {} });

    const result = await service.translate({
      text: 'The quick brown fox jumps over the lazy dog.',
      source: 'auto',
      target: 'fr',
    });

    expect(calls).toHaveLength(2);
    expect(result.detectedSource).toBe('en');
  });

  it('maps a persistent 5xx response to the network message after one retry', async () => {
    const { fetch, calls } = fakeFetch(async () => new Response('', { status: 502 }));
    const service = createTranslationService({ fetch, sleep: async () => {} });

    const error = await captureError(
      service.translate({ text: 'Hello', source: 'auto', target: 'ar' }),
    );

    expect(error.code).toBe('network');
    expect(calls).toHaveLength(2);
  });

  it('aborts at 15 seconds without retrying', async () => {
    vi.useFakeTimers();
    try {
      const { fetch, calls } = fakeFetch(
        ({ init }) =>
          new Promise<Response>((_resolve, reject) => {
            init.signal?.addEventListener(
              'abort',
              () => reject(new DOMException('Aborted', 'AbortError')),
              { once: true },
            );
          }),
      );
      const service = createTranslationService({ fetch });

      const promise = captureError(
        service.translate({
          text: 'Hello',
          source: 'auto',
          target: 'ar',
        }),
      );
      await vi.advanceTimersByTimeAsync(15_000);
      const error = await promise;

      expect(error.code).toBe('timeout');
      expect(error.message).toBe('The translation took too long. Try again.');
      expect(calls).toHaveLength(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('caches successful results in memory', async () => {
    const { fetch, calls } = fakeFetch(async () => jsonResponse(ENGLISH_PHRASE_TO_FRENCH));
    const service = createTranslationService({ fetch });
    const request = {
      text: 'The quick brown fox jumps over the lazy dog.',
      source: 'auto',
      target: 'fr',
    };

    const first = await service.translate(request);
    const second = await service.translate(request);

    expect(calls).toHaveLength(1);
    expect(second).toEqual(first);

    await service.translate({ ...request, target: 'de' });
    expect(calls).toHaveLength(2);
  });

  it('expires cached results after about 10 minutes', async () => {
    let now = 1_000_000;
    const { fetch, calls } = fakeFetch(async () => jsonResponse(ENGLISH_PHRASE_TO_FRENCH));
    const service = createTranslationService({ fetch, now: () => now });
    const request = {
      text: 'The quick brown fox jumps over the lazy dog.',
      source: 'auto',
      target: 'fr',
    };

    await service.translate(request);
    now += 599_999;
    await service.translate(request);
    expect(calls).toHaveLength(1);

    now += 2;
    await service.translate(request);
    expect(calls).toHaveLength(2);
  });

  it('evicts the least recently used result after 50 entries', async () => {
    const { fetch, calls } = fakeFetch(async () =>
      jsonResponse([[['x', 'x', null, null, 1]], null, 'en']),
    );
    const service = createTranslationService({ fetch, now: () => 0 });
    const translate = (text: string): Promise<unknown> =>
      service.translate({ text, source: 'auto', target: 'fr' });

    for (let index = 0; index < 50; index += 1) {
      await translate(`text-${index}`);
    }
    expect(calls).toHaveLength(50);

    await translate('text-0');
    expect(calls).toHaveLength(50);

    await translate('text-50');
    expect(calls).toHaveLength(51);

    await translate('text-0');
    expect(calls).toHaveLength(51);

    await translate('text-1');
    expect(calls).toHaveLength(52);
  });

  it('does not cache failures', async () => {
    let attempt = 0;
    const { fetch, calls } = fakeFetch(async () => {
      attempt += 1;
      return attempt === 1
        ? new Response('', { status: 429 })
        : jsonResponse(ENGLISH_PHRASE_TO_FRENCH);
    });
    const service = createTranslationService({ fetch });
    const request = {
      text: 'The quick brown fox jumps over the lazy dog.',
      source: 'auto',
      target: 'fr',
    };

    await captureError(service.translate(request));
    const result = await service.translate(request);

    expect(calls).toHaveLength(2);
    expect(result.translation).toBe('Le renard brun rapide saute par-dessus le chien paresseux.');
  });

  it('aborts an in-flight request without caching it', async () => {
    let attempt = 0;
    const { fetch, calls } = fakeFetch(({ init }) => {
      attempt += 1;
      if (attempt > 1) return Promise.resolve(jsonResponse(ENGLISH_PHRASE_TO_FRENCH));
      return new Promise<Response>((_resolve, reject) => {
        init.signal?.addEventListener(
          'abort',
          () => reject(new DOMException('Aborted', 'AbortError')),
          { once: true },
        );
      });
    });
    const service = createTranslationService({ fetch });
    const request = {
      text: 'The quick brown fox jumps over the lazy dog.',
      source: 'auto',
      target: 'fr',
    };
    const controller = new AbortController();

    const pending = captureAnyError(service.translate(request, controller.signal));
    controller.abort();
    const error = await pending;

    expect(error).toBeInstanceOf(DOMException);
    expect((error as DOMException).name).toBe('AbortError');
    expect(calls).toHaveLength(1);

    await service.translate(request);
    expect(calls).toHaveLength(2);
  });

  it('does not send a request when the caller is already cancelled', async () => {
    const { fetch, calls } = fakeFetch(async () => jsonResponse(ENGLISH_PHRASE_TO_FRENCH));
    const service = createTranslationService({ fetch });
    const controller = new AbortController();
    controller.abort();

    const error = await captureAnyError(
      service.translate({ text: 'Hello', source: 'auto', target: 'fr' }, controller.signal),
    );

    expect(error).toBeInstanceOf(DOMException);
    expect((error as DOMException).name).toBe('AbortError');
    expect(calls).toHaveLength(0);
  });
});
