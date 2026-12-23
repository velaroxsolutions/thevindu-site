import { test } from 'node:test';
import assert from 'node:assert/strict';
import { threads } from '../../src/check/words.ts';
import { visit } from './site.ts';

test('the side screen says what a landmark is connected to', () =>
  visit('/#projects', { paused: true }, async (page) => {
    await page.waitForTimeout(400);
    assert.match(await page.locator('#projects .thread-note').innerText(), /^Aperis connects to\s+Posting more\s+Aperis for the web/);
    await page.locator('#projects [data-landmark="Cadence"]').hover();
    assert.match(await page.locator('#projects .thread-note').innerText(), /^Cadence connects to\s+Making content/);
  }));

for (const paused of [false, true]) {
  test(`clicking a connection flies there and lights it up${paused ? ', also while paused' : ''}`, () =>
    visit('/#projects', { paused }, async (page) => {
      await page.waitForTimeout(paused ? 400 : 1500);
      await page.locator('#projects .thread-note a', { hasText: 'Posting more' }).click();
      await page.waitForFunction(() => document.documentElement.dataset.at === 'lessons');
      await page.waitForFunction(() => document.querySelector('.landmark-name.lit')?.textContent === 'Posting more');
    }));
}

test('every thread in the words shows up on both sides', () =>
  visit('/', { paused: true }, async (page) => {
    const shown = new Set<string>();
    for (const row of await page.locator('[data-landmark]').all()) {
      await row.scrollIntoViewIfNeeded();
      await row.hover();
      await page.waitForTimeout(120);
      const [title] = [(await row.getAttribute('data-landmark'))!];
      const note = row.locator('xpath=ancestor::section').locator('.thread-note');
      if (!(await note.count()) || !(await note.isVisible())) continue;
      const text = await note.innerText();
      if (text.startsWith(title)) for (const link of await note.locator('a').allInnerTexts()) shown.add(`${title} > ${link}`);
    }
    // Lessons only lists its newest three, so not every landmark has a row.
    const rows = new Set(await page.locator('[data-landmark]').evaluateAll((all) => all.map((e) => (e as HTMLElement).dataset.landmark)));
    for (const [a, b] of threads().pairs) {
      if (rows.has(a)) assert.ok(shown.has(`${a} > ${b}`), `${a} doesn't show ${b}`);
      if (rows.has(b)) assert.ok(shown.has(`${b} > ${a}`), `${b} doesn't show ${a}`);
    }
  }));
