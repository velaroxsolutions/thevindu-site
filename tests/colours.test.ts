// Words have to be easy to read in light and dark. 4.5 to 1 is the accessibility standard (WCAG AA).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { colours } from '../src/styles/read.ts';

const all = colours();

/** How bright a colour looks, from 0 (black) to 1 (white). */
const brightness = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [dark, light] = [brightness(a), brightness(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

for (const theme of ['light', 'dark'] as const) {
  for (const words of ['ink', 'text', 'muted', 'iris']) {
    for (const behind of ['mist', 'surface']) {
      test(`${words} on ${behind} is readable in ${theme}`, () => {
        const ratio = contrast(all[words][theme], all[behind][theme]);
        assert.ok(ratio >= 4.5, `only ${ratio.toFixed(2)} to 1`);
      });
    }
  }
}
