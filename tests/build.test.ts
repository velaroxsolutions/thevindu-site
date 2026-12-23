// Checks the finished site in dist/. Run `npm run build` first, or use `npm run verify`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { islands } from '../src/check/words.ts';

const pages = readdirSync('dist', { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.html'))
  .map((f) => ({ name: f, html: readFileSync(join('dist', f), 'utf8') }));

test('there is a front page', () => {
  assert.ok(pages.some((p) => p.name === 'index.html'));
});

for (const { name, html } of pages) {
  test(`${name} has everything a page needs`, () => {
    assert.match(html, /<html lang="en"/);
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /<meta name="description" content="[^"]+"/);
    assert.match(html, /<link rel="canonical" href="https:\/\/thevindu\.velarox\.app\//);
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1, 'a page has exactly one main heading');
  });
}

test('the email address is never written out in a page', () => {
  for (const { name, html } of pages) assert.doesNotMatch(html, /[\w.+-]+@gmail\.com/, name);
});

test('every post and project has a page', () => {
  for (const name of ['lessons/late-task', 'research/flow-state', 'projects/aperis', 'about', 'cv', 'lessons', 'research', 'projects']) {
    assert.ok(pages.some((p) => p.name === join(name, 'index.html')), name);
  }
});

test('every island can be read on the front page without JavaScript', () => {
  const front = pages.find((p) => p.name === 'index.html')!.html;
  for (const { id, past, items } of islands()) {
    if (past) continue;
    assert.ok(front.includes(`id="${id}"`), id);
    for (const { title } of items) assert.ok(front.includes(title), title);
  }
});
