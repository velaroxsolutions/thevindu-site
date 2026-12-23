// Leaving the front page and coming back puts you in the same spot, whichever way you come back.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { visit, type Size } from './site.ts';

const ways: Record<string, (page: Page) => Promise<unknown>> = {
  'the back button': (page) => page.goBack(),
  'Back to the planet': (page) => page.locator('.back a').click(),
  'the name in the menu': (page) => page.locator('header .name').click(),
};

for (const size of ['laptop', 'phone'] as Size[]) {
  for (const [name, back] of Object.entries(ways)) {
    test(`${name} returns to the same spot on a ${size}`, () =>
      visit('/', { size }, async (page) => {
        await page.locator('#projects').evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY + 60, behavior: 'instant' }));
        await page.waitForTimeout(500);
        const before = await page.evaluate(() => scrollY);
        await page.locator('#projects .side a').first().click();
        await page.waitForURL('**/projects/aperis');
        await back(page);
        await page.waitForFunction(() => location.pathname === '/' && document.readyState === 'complete');
        await page.waitForTimeout(800);
        const after = await page.evaluate(() => scrollY);
        assert.ok(Math.abs(after - before) <= 2, `it was at ${before} and came back to ${after}`);
      }));
  }
}

test('a link to an island still goes to that island', () =>
  visit('/', {}, async (page) => {
    await page.locator('#projects').evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
    await page.waitForTimeout(300);
    await page.locator('#projects .side a').first().click();
    await page.waitForURL('**/projects/aperis');
    await page.locator('header nav a', { hasText: 'Lessons' }).click();
    await page.waitForFunction(() => document.documentElement.dataset.at === 'lessons');
  }));
