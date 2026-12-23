// Follows every link inside the finished site, and every address the earlier site had.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pages, problem } from './built.ts';

const inside = (link: string) => /^[/#]/.test(link) && !link.startsWith('//');

test('no link inside the site is dead', () => {
  const dead = pages.flatMap(({ address, html }) =>
    [...html.matchAll(/(?:href|src)="([^"]+)"/g)]
      .map(([, link]) => link.replaceAll('&amp;', '&'))
      .filter(inside)
      .map((link) => ({ link, wrong: problem(link, address) }))
      .filter(({ wrong }) => wrong)
      .map(({ link, wrong }) => `${address} links to ${link}: ${wrong}`),
  );
  assert.deepEqual([...new Set(dead)], []);
});

test('a dead link would be found', () => {
  assert.match(problem('/not-a-page')!, /no such page/);
  assert.match(problem('/about#not-a-spot')!, /nothing called/);
  assert.equal(problem('/about#photos'), undefined);
  assert.equal(problem('/lessons#focus'), undefined);
});

test('every page can be shared with its own picture', () => {
  for (const { address, html } of pages) {
    const card = html.match(/property="og:image" content="https:\/\/[^/]+([^"]+)"/)?.[1];
    assert.ok(card, `${address} has no picture`);
    assert.equal(problem(card), undefined, card);
  }
});

test('every link in the feed works', () => {
  const links = [...readFileSync('dist/rss.xml', 'utf8').matchAll(/<link>([^<]+)<\/link>/g)].map(([, l]) => l);
  assert.ok(links.length > 5);
  for (const link of links) assert.equal(problem(new URL(link).pathname), undefined, link);
});

// ---- The earlier site ----
type Redirect = { source: string; destination: string };
const redirects: Redirect[] = JSON.parse(readFileSync('vercel.json', 'utf8')).redirects;

/** Does what Vercel does: the first matching line wins. */
function follow(address: string) {
  for (const { source, destination } of redirects) {
    const pattern = source.replaceAll('.', '\\.').replace(/\/:slug\*/, '(?:/(.*))?').replace(/:slug/, '([^/]+)');
    const match = address.match(new RegExp(`^${pattern}$`));
    if (match) return destination.replace(':slug', match[1]);
  }
  return address;
}

const old = readFileSync('tests/old-addresses.txt', 'utf8').split('\n').filter((l) => l.startsWith('/'));
for (const address of old) {
  test(`the old address ${address} still leads somewhere`, () => {
    assert.equal(problem(follow(address)), undefined, `it goes to ${follow(address)}`);
  });
}
