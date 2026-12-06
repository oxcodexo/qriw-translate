import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SUPPORT_URL = 'https://github.com/oxcodexo/qriw-translate/issues';
const LIMITED_USE =
  'The use of information received from Google APIs will adhere to the Chrome Web Store User Data Policy, including the Limited Use requirements.';

const surfaces = [
  {
    name: 'repository policy',
    path: fileURLToPath(new URL('../../PRIVACY.md', import.meta.url)),
  },
  {
    name: 'bundled privacy page',
    path: fileURLToPath(new URL('../../public/privacy.html', import.meta.url)),
  },
];

const readSurface = (path: string): string => readFileSync(path, 'utf8').replace(/\s+/g, ' ');

describe.each(surfaces)('$name', ({ path }) => {
  it('includes the public support link', () => {
    expect(readSurface(path)).toContain(SUPPORT_URL);
  });

  it('includes the Chrome Web Store Limited Use statement', () => {
    expect(readSurface(path)).toContain(LIMITED_USE);
  });
});
