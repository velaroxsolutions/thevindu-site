// The planet on its own: it turns, it can be dragged and paused, and it leaves room for the words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { picture, planet, SIZES, visit, type Size } from './site.ts';

test('it turns by itself', () =>
  visit('/', {}, async (page) => {
    const before = await picture(page);
    await page.waitForTimeout(400);
    assert.notEqual(await picture(page), before);
  }));

test('the pause button stops it, and the choice is remembered', () =>
  visit('/', {}, async (page) => {
    await page.locator('.front .motion').click();
    await page.mouse.move(5, 5);
    await page.waitForTimeout(300);
    const before = await picture(page);
    await page.waitForTimeout(400);
    assert.equal(await picture(page), before);
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.evaluate(() => document.documentElement.dataset.motion), 'off');
  }));

test('dragging turns it, also while paused', () =>
  visit('/', { paused: true }, async (page) => {
    await page.mouse.move(900, 380);
    await page.waitForTimeout(200);
    const before = await picture(page);
    await page.mouse.down();
    await page.mouse.move(760, 380, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(200);
    assert.notEqual(await picture(page), before);
  }));

for (const size of Object.keys(SIZES) as Size[]) {
  test(`it fits next to the words on a ${size}`, () =>
    visit('/', { size }, async (page) => {
      const [width, height] = SIZES[size];
      const { x, y, radius } = await planet(page);
      assert.ok(x - radius >= -1 && x + radius <= width + 1, 'it goes off the side');
      assert.ok(y - radius >= 60 && y + radius <= height, 'it goes off the top or bottom');

      if (width < 900) {
        const headline = (await page.locator('.front h1').boundingBox())!;
        assert.ok(y + radius <= headline.y + 2, 'it touches the headline');
      }
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(sideways <= 0, 'the page scrolls sideways');
    }));
}

test('without JavaScript the page is just words', () =>
  visit('/', { javaScript: false }, async (page) => {
    assert.equal(await page.locator('.planet').isVisible(), false);
    assert.ok(await page.locator('h1').isVisible());
  }));
