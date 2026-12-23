// Scrolling, the menu and a sign all lead to the same stop, and the keyboard works too.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { planet, visit } from './site.ts';

const at = (page: Page) => page.evaluate(() => document.documentElement.dataset.at);
const arrive = async (page: Page, stop: string) => {
  await page.waitForFunction((s) => document.documentElement.dataset.at === s, stop);
  await page.waitForTimeout(1200);
};
const near = (a: { x: number; y: number; radius: number }, b: typeof a) =>
  assert.ok(Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.radius - b.radius) < 6, `${JSON.stringify(a)} is not ${JSON.stringify(b)}`);

test('scrolling, the menu and a sign lead to the same place', async () => {
  const places: { x: number; y: number; radius: number }[] = [];
  await visit('/', {}, async (page) => {
    await page.locator('#now').evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
    await arrive(page, 'now');
    places.push(await planet(page));
  });
  await visit('/', {}, async (page) => {
    await page.locator('header nav a', { hasText: 'Now' }).click();
    await arrive(page, 'now');
    places.push(await planet(page));
  });
  await visit('/', {}, async (page) => {
    await page.locator('.island-name.shown', { hasText: 'Now' }).click({ force: true });
    await arrive(page, 'now');
    places.push(await planet(page));
  });
  near(places[1], places[0]);
  near(places[2], places[0]);
});

test('the menu underlines the island you are at', () =>
  visit('/#projects', {}, async (page) => {
    await arrive(page, 'projects');
    assert.equal(await page.locator('header nav [aria-current]').innerText(), 'Projects');
  }));

test('the keyboard flies too', () =>
  visit('/', {}, async (page) => {
    await page.locator('header nav a', { hasText: 'Lessons' }).focus();
    await page.keyboard.press('Enter');
    await arrive(page, 'lessons');
    assert.equal(await at(page), 'lessons');
  }));

test('it flies there and back while motion is paused', () =>
  visit('/', { paused: true }, async (page) => {
    await page.locator('header nav a', { hasText: 'About' }).click();
    await arrive(page, 'about');
    await page.keyboard.press('Home');
    await arrive(page, 'front');
  }));

test('at the end the planet becomes the ring', () =>
  visit('/', {}, async (page) => {
    await page.locator('.end').evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
    await arrive(page, 'end');
    assert.ok((await planet(page)).radius < 5);
    assert.ok(await page.locator('.end .button').isVisible());
  }));

test('what broke shows the other lines', () =>
  visit('/#projects', {}, async (page) => {
    await arrive(page, 'projects');
    const line = page.locator('.projects .didnt').first();
    assert.equal(await line.isVisible(), false);
    await page.locator('[data-show="broke"]').click();
    assert.equal(await line.isVisible(), true);
  }));
