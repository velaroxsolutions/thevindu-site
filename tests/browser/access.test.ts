// Every kind of page works for people who use a screen reader, a keyboard or more contrast.
// axe is the checker most accessibility teams use.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { visit, type Size } from './site.ts';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const PAGES = ['/', '/#projects', '/lessons', '/lessons/late-task', '/research/viral-video', '/projects', '/projects/aperis', '/about', '/cv', '/404.html'];

for (const size of ['laptop', 'phone'] as Size[]) {
  for (const dark of [false, true]) {
    test(`axe finds nothing on a ${size} in ${dark ? 'dark' : 'light'}`, async () => {
      for (const path of PAGES) {
        await visit(path, { size, dark, paused: true }, async (page) => {
          await page.waitForTimeout(300);
          await page.evaluate(axe);
          const found = await page.evaluate(async () => {
            // @ts-expect-error axe arrives with the line above
            const { violations } = await window.axe.run();
            return violations.map((v: { id: string; nodes: { html: string }[] }) => `${v.id}: ${v.nodes[0].html.slice(0, 120)}`);
          });
          assert.deepEqual(found, [], path);
        });
      }
    });
  }
}

test('the short version opens and closes with the keyboard', () =>
  visit('/', {}, async (page) => {
    await page.locator('header [data-short-version]').focus();
    await page.keyboard.press('Enter');
    assert.ok(await page.locator('#short-version').isVisible());
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#short-version').isVisible(), false);
  }));

test('everything on the side screens can be reached with Tab', () =>
  visit('/', { paused: true }, async (page) => {
    const wanted = await page.locator('.side a').evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
    const reached = new Set<string>();
    for (let i = 0; i < 90; i++) {
      await page.keyboard.press('Tab');
      reached.add(await page.evaluate(() => (document.activeElement as HTMLAnchorElement)?.href ?? ''));
    }
    assert.deepEqual(wanted.filter((href) => !reached.has(href)), []);
  }));
