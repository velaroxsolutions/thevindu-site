// Reads the colours in tokens.css, for the few places that can't use CSS: preview cards and tests.
import { readFileSync } from 'node:fs';

type Colour = { light: string; dark: string };

export function colours(): Record<string, Colour> {
  const css = readFileSync('src/styles/tokens.css', 'utf8');
  return Object.fromEntries(
    [...css.matchAll(/--(\w+): light-dark\((#\w{6}), (#\w{6})\)/g)].map(([, name, light, dark]) => [name, { light, dark }]),
  );
}
