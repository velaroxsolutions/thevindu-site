// Reads the finished site in dist/, for the tests that check it.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';

export type Page = { file: string; address: string; html: string };

export const pages: Page[] = readdirSync('dist', { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.html'))
  .map((file) => file.replaceAll(sep, '/')) // Windows writes about\\index.html
  .map((file) => ({
    file,
    address: `/${file.replace(/\/?index\.html$/, '')}`,
    html: readFileSync(join('dist', file), 'utf8'),
  }));

/** Says what's wrong with a link inside the site, or nothing when it works. `/about#photos` needs both the page and the spot. */
export function problem(link: string, from = '/'): string | undefined {
  const { pathname, hash } = new URL(link, `https://site${from}`);
  const address = decodeURIComponent(pathname).replace(/(.)\/$/, '$1');
  const page = pages.find((p) => p.address === address);
  if (!page) return existsSync(join('dist', address)) ? undefined : 'there is no such page';

  const spot = decodeURIComponent(hash.slice(1));
  // Topics on the lessons and research pages aren't spots, but they do open from the address.
  if (spot && ![`id="${spot}"`, `data-topic="${spot}"`].some((mark) => page.html.includes(mark))) {
    return `${address} has nothing called #${spot}`;
  }
}
