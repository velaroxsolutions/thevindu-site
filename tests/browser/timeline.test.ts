import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { overlaps, picture, SIZES, visit, type Size } from './site.ts';

const said = (page: Page) => page.locator('.timeline output').innerText();
const drag = (page: Page, to: number) =>
  page.locator('.timeline input').evaluate((e, n) => {
    (e as HTMLInputElement).value = String(n);
    e.dispatchEvent(new Event('input', { bubbles: true }));
  }, to);

test('it plays from 2018 and moves on by itself', () =>
  visit('/', {}, async (page) => {
    await page.locator('.grow').click();
    assert.match(await said(page), /^2018/);
    await page.waitForFunction(() => document.querySelector('.timeline output')!.textContent!.startsWith('2019'), null, { timeout: 4000 });
  }));

test('it closes by itself at the end', () =>
  visit('/', {}, async (page) => {
    await page.clock.install();
    await page.locator('.grow').click();
    for (let i = 0; i < 40; i++) await page.clock.runFor(1500);
    assert.equal(await page.locator('.timeline').isVisible(), false);
    assert.ok(await page.locator('.grow').isVisible());
  }));

for (const [way, close] of Object.entries({
  Done: (page: Page) => page.locator('.done').click(),
  Escape: (page: Page) => page.keyboard.press('Escape'),
  scrolling: (page: Page) => page.locator('#now').evaluate((e) => e.scrollIntoView({ behavior: 'instant' })),
})) {
  test(`${way} closes it and goes back to Now`, () =>
    visit('/', { paused: true }, async (page) => {
      await page.waitForTimeout(300);
      const before = await picture(page);
      await page.locator('.grow').click();
      await drag(page, 1);
      await page.waitForTimeout(200);
      assert.notEqual(await picture(page), before);
      await close(page);
      await page.waitForTimeout(300);
      assert.equal(await page.locator('.timeline').isVisible(), false);
      assert.equal(await page.locator('.timeline input').inputValue(), await page.locator('.timeline input').getAttribute('max'));
    }));
}

test('Growing up shows in the past and not at Now', () =>
  visit('/', { paused: true }, async (page) => {
    const early = page.locator('.island-name.shown', { hasText: 'Growing up' });
    await page.waitForTimeout(300);
    assert.equal(await early.count(), 0);
    await page.locator('.grow').click();
    await drag(page, 0);
    await page.waitForTimeout(300);
    assert.equal(await early.count(), 1);
    await drag(page, 999);
    await page.waitForTimeout(300);
    assert.equal(await early.count(), 0);
  }));

for (const size of Object.keys(SIZES) as Size[]) {
  test(`nothing overlaps while it's open on a ${size}`, () =>
    visit('/', { size, paused: true }, async (page) => {
      await page.locator('.grow').click();
      const last = Number(await page.locator('.timeline input').getAttribute('max'));
      for (let n = 0; n <= last; n++) {
        await drag(page, n);
        await page.waitForTimeout(120);
        assert.deepEqual(await overlaps(page, ['.front h1', '.timeline output', '.timeline .done', '.island-name.shown', '.under b']), [], await said(page));
      }
    }));
}
