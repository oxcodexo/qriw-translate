import { describe, expect, it } from 'vitest';
import { isHostExcluded, normalizeSiteEntry } from './sites';

describe('normalizeSiteEntry', () => {
  it.each([
    ['example.com', 'example.com'],
    ['  Example.COM  ', 'example.com'],
    ['https://www.example.com/articles/one?q=1', 'www.example.com'],
    ['example.com:8080', 'example.com'],
    ['sub.example.com.', 'sub.example.com'],
    ['.example.com', 'example.com'],
    ['', null],
    ['   ', null],
    ['not a site', null],
    ['ftp://example.com', null],
    ['*.example.com', null],
    ['example.com#fragment', 'example.com'],
  ])('normalizes %j to %j', (input, expected) => {
    expect(normalizeSiteEntry(input)).toBe(expected);
  });
});

describe('isHostExcluded', () => {
  it('matches the exact host', () => {
    expect(isHostExcluded('example.com', ['example.com'])).toBe(true);
  });

  it('matches subdomains of an excluded site', () => {
    expect(isHostExcluded('news.example.com', ['example.com'])).toBe(true);
  });

  it('matches case-insensitively and ignores a trailing dot', () => {
    expect(isHostExcluded('News.Example.COM.', ['Example.com'])).toBe(true);
  });

  it('matches an excluded entry that includes a scheme or path', () => {
    expect(isHostExcluded('www.example.com', ['https://www.example.com/path'])).toBe(true);
  });

  it('does not match a host that merely ends with the same text', () => {
    expect(isHostExcluded('notexample.com', ['example.com'])).toBe(false);
  });

  it('does not exclude a parent domain when only a subdomain is listed', () => {
    expect(isHostExcluded('example.com', ['www.example.com'])).toBe(false);
  });

  it('returns false for an empty site list', () => {
    expect(isHostExcluded('example.com', [])).toBe(false);
  });
});
