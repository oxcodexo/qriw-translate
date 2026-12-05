/**
 * Normalizes an excluded-sites entry to a lowercase hostname. The options page
 * accepts a bare host, a host with a port, or a full URL and stores only the
 * hostname. Invalid entries return null.
 */
export function normalizeSiteEntry(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;

  const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return null;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (url.username || url.password) return null;

  const host = url.hostname.toLowerCase().replace(/^\.+|\.+$/g, '');
  if (!host || host.includes('*')) return null;
  return host;
}

/**
 * True when the host matches an excluded site exactly or is a subdomain of
 * one. Excluding `example.com` therefore covers `www.example.com` and
 * `news.example.com`, while excluding only `www.example.com` leaves the parent
 * host alone.
 */
export function isHostExcluded(hostname: string, excludedSites: readonly string[]): boolean {
  const host = hostname
    .trim()
    .toLowerCase()
    .replace(/^\.+|\.+$/g, '');
  if (!host) return false;

  return excludedSites.some((entry) => {
    const site = normalizeSiteEntry(entry);
    return site !== null && (host === site || host.endsWith(`.${site}`));
  });
}
