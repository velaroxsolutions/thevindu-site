import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIZES, visit, type Size } from './site.ts';

for (const size of Object.keys(SIZES) as Size[]) {
  test(`About shows its numbers and fits on a ${size}`, () =>
    visit('/about', { size }, async (page) => {
      assert.equal(await page.locator('.tile').count(), 3);
      assert.equal(await page.locator('.year:visible').count(), 1);
      assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
    }));
}

test('pointing at a day on GitHub says what happened', () =>
  visit('/about', {}, async (page) => {
    await page.locator('.year.long .level-3').first().hover();
    assert.match(await page.locator('.says').innerText(), /^9 contributions on /);
    await page.mouse.move(2, 2);
    assert.match(await page.locator('.says').innerText(), /this past year/);
  }));

test('all three chess puzzles can be solved, and a wrong move can be tried again', () =>
  visit('/about', {}, async (page) => {
    const move = async (from: string, to: string) => {
      await page.locator(`[data-square=${from}]`).click();
      await page.locator(`[data-square=${to}]`).click();
    };
    const result = page.locator('.result');
    await move('e1', 'e7');
    assert.match(await result.innerText(), /Try again/);
    for (const [from, to] of [['e1', 'e8'], ['g5', 'f7'], ['f3', 'f7']]) {
      await move(from, to);
      assert.match(await result.innerText(), /Checkmate/);
      await page.locator('.another').click();
    }
    assert.match(await result.innerText(), /White to move/);
  }));
