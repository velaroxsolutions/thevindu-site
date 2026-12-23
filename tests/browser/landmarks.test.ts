// Every island shows its landmarks with their names, and nothing covers anything else.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { islands } from '../../src/check/words.ts';
import { overlaps, SIZES, visit, type Size } from './site.ts';

const present = islands().filter((i) => !i.past);

for (const size of Object.keys(SIZES) as Size[]) {
  test(`names on the islands don't cover each other on a ${size}`, () =>
    visit('/', { size, paused: true }, async (page) => {
      for (const { id, items } of present) {
        await page.locator(`#${id}`).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
        await page.waitForFunction((s) => document.documentElement.dataset.at === s, id);
        await page.waitForTimeout(300);
        const names = await page.locator('.landmark-name.shown:not(.small)').allInnerTexts();
        assert.ok(names.length > 0, `${id} shows no names`);
        for (const { title } of items.slice(0, 6)) assert.ok(names.includes(title), `${id} doesn't show ${title}`);
        assert.deepEqual(await overlaps(page, ['.landmark-name.shown:not(.small)', `#${id} .side`]), [], id);
      }
    }));
}

test('pointing at a landmark lights up its row, and the other way around', () =>
  visit('/#now', { paused: true }, async (page) => {
    await page.waitForTimeout(400);
    const name = page.locator('.landmark-name', { hasText: 'One class' });
    const row = page.locator('#now [data-landmark="One class"]');
    await name.hover();
    assert.match((await row.getAttribute('class')) ?? '', /lit/);
    await page.mouse.move(2, 300);
    assert.doesNotMatch((await row.getAttribute('class')) ?? '', /lit/);
    await row.hover();
    assert.match((await name.getAttribute('class')) ?? '', /lit/);
  }));

test('clicking a landmark opens its page', () =>
  visit('/#projects', { paused: true }, async (page) => {
    await page.waitForTimeout(400);
    await page.locator('.landmark-name.shown', { hasText: 'Cadence' }).click();
    await page.waitForURL('**/projects/cadence');
  }));

test('nothing from a past island shows at Now', () =>
  visit('/', { paused: true }, async (page) => {
    for (const { id } of present) {
      await page.locator(`#${id}`).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
      await page.waitForTimeout(250);
      assert.equal(await page.locator('.landmark-name.shown', { hasText: 'Chess champions' }).count(), 0);
    }
  }));
