// The front page: one sign and one name per island, and nothing on top of anything else.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { overlaps, SIZES, visit, type Size } from './site.ts';

for (const size of Object.keys(SIZES) as Size[]) {
  test(`names never cover each other or the headline on a ${size}`, () =>
    visit('/', { size, paused: true }, async (page) => {
      const [width] = SIZES[size];
      const { x, y } = await page.locator('.ball').evaluate((b) => {
        const { left, top, width } = b.getBoundingClientRect();
        return { x: left + width / 2, y: top + width / 2 };
      });
      const seen = new Set<string>();
      for (let i = 0; i < 12; i++) {
        await page.mouse.move(x, y + 40);
        await page.mouse.down();
        await page.mouse.move(x + Math.min(120, width / 4), y + 40, { steps: 4 });
        await page.mouse.up();
        await page.mouse.move(2, 300);
        await page.waitForTimeout(260);
        const names = await page.locator('.island-name.shown').all();
        for (const name of names) seen.add(await name.innerText());
        assert.deepEqual(await overlaps(page, ['.island-name.shown', '.front h1']), []);
      }
      assert.equal(seen.size, 5, `only saw ${[...seen]}`);
    }));
}

test('the dots spell the name once, then become the planet', () =>
  visit('/', {}, async (page) => {
    const strength = () => page.locator('.ball').evaluate((b) => Number((b as HTMLElement).style.opacity));
    await page.waitForFunction(() => document.querySelector<HTMLElement>('.ball')!.style.opacity === '1');
    await page.reload();
    await page.waitForSelector('.has-planet');
    await page.waitForTimeout(100);
    assert.equal(await strength(), 1, 'the second time, the planet is there right away');
  }));
