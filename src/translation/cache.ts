import type { TranslationRequest, TranslationResult } from './types';

export const CACHE_LIMIT = 50;
export const CACHE_TTL_MS = 10 * 60 * 1000;

interface CacheEntry {
  value: TranslationResult;
  expiresAt: number;
}

export function translationCacheKey(request: TranslationRequest): string {
  return `${request.source}|${request.target}|${request.text}`;
}

/**
 * A memory-only LRU cache. Entries expire after the TTL and are never
 * persisted, so selected text cannot survive a page or browser restart.
 */
export class TranslationCache {
  private readonly entries = new Map<string, CacheEntry>();

  constructor(
    private readonly limit: number,
    private readonly ttlMs: number,
    private readonly now: () => number,
  ) {}

  get(key: string): TranslationResult | undefined {
    const entry = this.entries.get(key);
    if (!entry) return undefined;

    if (entry.expiresAt <= this.now()) {
      this.entries.delete(key);
      return undefined;
    }

    this.entries.delete(key);
    this.entries.set(key, entry);
    return entry.value;
  }

  set(key: string, value: TranslationResult): void {
    this.entries.delete(key);

    while (this.entries.size >= this.limit) {
      const oldest = this.entries.keys().next().value;
      if (oldest === undefined) break;
      this.entries.delete(oldest);
    }

    this.entries.set(key, {
      value,
      expiresAt: this.now() + this.ttlMs,
    });
  }
}
