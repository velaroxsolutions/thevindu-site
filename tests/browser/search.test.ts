import { test } from 'node:test';
import assert from 'node:assert/strict';
import { visit } from './site.ts';

test('search opens with / and closes with Escape', () =>
  visit('/', {}, async (page) => {
    await page.keyboard.press('/');
    assert.ok(await page.locator('.search').isVisible());
    await page.keyboard.type('cadence');
    assert.match(await page.locator('.found').innerText(), /1 thing\s+Cadence/);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.search').isVisible(), false);
    assert.equal(await page.evaluate(() => document.activeElement?.className.includes('look')), true);
  }));

test('a topic can be picked, and Enter opens the first thing', () =>
  visit('/', { size: 'phone' }, async (page) => {
    await page.locator('.look').click();
    await page.locator('.search .topics button', { hasText: '#lessons' }).click();
    assert.match(await page.locator('.found p').innerText(), /6 things/);
    await page.keyboard.press('Enter');
    await page.waitForURL('**/lessons/*');
  }));

test('something unknown says so', () =>
  visit('/', {}, async (page) => {
    await page.keyboard.press('/');
    await page.keyboard.type('swimming');
    assert.match(await page.locator('.found').innerText(), /Nothing by that name yet/);
  }));
