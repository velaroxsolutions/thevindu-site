// Opens the finished site in a real browser, for the tests in this folder.
// Run `npm run build` first. The first time, also run `npx playwright install chromium`.
import assert from 'node:assert/strict';
import { after } from 'node:test';
import { preview } from 'astro';
import { chromium, type Page } from 'playwright';

// Every test file runs by itself, sometimes at the same time as others, so each one gets its own address.
const server = await preview({ root: '.', server: { port: 4700 + (process.pid % 1000) }, logLevel: 'error' });
const browser = await chromium.launch();
after(async () => {
  await browser.close();
  await server.stop();
});

export const SIZES = {
  'small phone': [320, 568],
  phone: [390, 844],
  tablet: [820, 1180],
  laptop: [1280, 720],
  'wide screen': [1920, 1080],
} as const;
export type Size = keyof typeof SIZES;

type Options = { size?: Size; dark?: boolean; paused?: boolean; javaScript?: boolean };

/** Opens a page, lets the test try things, and fails if the page itself reports an error. */
export async function visit(path: string, options: Options, tryThings: (page: Page) => Promise<void>) {
  const { size = 'laptop', dark = false, paused = false, javaScript = true } = options;
  const [width, height] = SIZES[size];
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: dark ? 'dark' : 'light',
    hasTouch: width < 900,
    javaScriptEnabled: javaScript,
  });
  try {
    if (paused) await context.addInitScript(() => localStorage.setItem('motion', 'off'));
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`http://localhost:${server.port}${path}`, { waitUntil: 'networkidle' });
    await tryThings(page);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

/** Where the planet is on the screen. */
export const planet = (page: Page) =>
  page.locator('.ball').evaluate((ball) => {
    const { left, top, width } = ball.getBoundingClientRect();
    return { x: left + width / 2, y: top + width / 2, radius: width / 2 };
  });

/** A picture of the middle of the planet, to see if anything moved. */
export async function picture(page: Page) {
  const { x, y, radius } = await planet(page);
  const side = radius * 0.8;
  const shot = await page.screenshot({ clip: { x: x - side / 2, y: y - side / 2, width: side, height: side } });
  return shot.toString('base64');
}

/** Things that cover each other, as "this over that". Words inside an element count, not its empty space. */
export const overlaps = (page: Page, selectors: string[]) =>
  page.evaluate((selectors) => {
    const boxes = selectors
      .flatMap((s) => [...document.querySelectorAll<HTMLElement>(s)])
      .filter((e) => getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity !== '0')
      .map((e) => {
        const words = document.createRange();
        words.selectNodeContents(e);
        const { left, right, top, bottom } = (getComputedStyle(e).backgroundColor === 'rgba(0, 0, 0, 0)' ? words : e).getBoundingClientRect();
        return { name: e.innerText.trim().slice(0, 30), left, right, top, bottom };
      });
    const found: string[] = [];
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        const across = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (across > 1 && down > 1) found.push(`${a.name} over ${b.name}`);
      }),
    );
    return found;
  }, selectors);
