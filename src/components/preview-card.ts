// Draws the picture people see when a page is shared: the title, a line under it, and the planet.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { decompress } from 'wawoff2';
import { colours } from '../styles/read.ts';

const WIDTH = 1200;
const HEIGHT = 630;
const COLUMN = 650;

type Font = { family: 'Unbounded' | 'Inter'; size: number };

/** The drawing tool can't open web fonts, so they're unpacked once into a temporary folder. */
const fonts = (async () => {
  const find = createRequire(import.meta.url).resolve;
  const folder = join(tmpdir(), 'planet-thev-fonts');
  mkdirSync(folder, { recursive: true });

  const files: string[] = [];
  // One at a time: the unpacker reuses its memory, so two at once would mix them up.
  for (const name of ['unbounded/files/unbounded-latin-600-normal', 'inter/files/inter-latin-400-normal']) {
    const file = join(folder, `${name.split('/').pop()}.ttf`);
    writeFileSync(file, await decompress(readFileSync(find(`@fontsource/${name}.woff2`))));
    files.push(file);
  }
  return files;
})();

const safe = (words: string) => words.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const text = (words: string, x: number, y: number, { family, size }: Font, fill: string) =>
  `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" fill="${fill}">${safe(words)}</text>`;
const svg = (inside: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">${inside}</svg>`;

export async function previewCard(title: string, line: string) {
  const font = { fontFiles: await fonts, loadSystemFonts: false };
  const { mist, ink, muted, hollow } = colours();

  const widthOf = (words: string, f: Font) =>
    new Resvg(svg(text(words, 0, 200, f, ink.light)), { font }).getBBox()?.width ?? 0;
  /** Splits words into rows that fit the column. */
  const rows = (words: string, f: Font) =>
    words.split(' ').reduce<string[]>((done, word) => {
      const last = done.at(-1);
      if (last && widthOf(`${last} ${word}`, f) <= COLUMN) return [...done.slice(0, -1), `${last} ${word}`];
      return [...done, word];
    }, []);

  const big: Font = { family: 'Unbounded', size: title.length > 40 ? 50 : 60 };
  const small: Font = { family: 'Inter', size: 30 };
  const titleRows = rows(title, big);
  const lineRows = rows(line, small);
  const titleTop = HEIGHT / 2 - ((titleRows.length - 1) * big.size * 1.14) / 2 + big.size * 0.35;
  const lineTop = HEIGHT - 76 - (lineRows.length - 1) * 42;

  const picture = svg(
    [
      `<rect width="${WIDTH}" height="${HEIGHT}" fill="${mist.light}"/>`,
      planet(ink.light, hollow.light),
      text('thev', 70, 100, { family: 'Unbounded', size: 34 }, ink.light),
      ...titleRows.map((row, i) => text(row, 70, titleTop + i * big.size * 1.14, big, ink.light)),
      ...lineRows.map((row, i) => text(row, 70, lineTop + i * 42, small, muted.light)),
    ].join(''),
  );
  return new Resvg(picture, { font }).render().asPng();
}

/** Half hollow, half filled, like everything still being built. */
function planet(filled: string, hollow: string) {
  const points = 900;
  return Array.from({ length: points }, (_, i) => {
    const y = 1 - (i / (points - 1)) * 2;
    const out = Math.sqrt(1 - y * y);
    const turn = Math.PI * (3 - Math.sqrt(5)) * i + 0.6;
    if (Math.sin(turn) < 0) return '';
    const at = `cx="${(1030 + Math.cos(turn) * out * 245).toFixed(1)}" cy="${(315 + y * 245).toFixed(1)}"`;
    return Math.cos(turn) < 0
      ? `<circle ${at} r="4" fill="none" stroke="${hollow}" stroke-width="1.5"/>`
      : `<circle ${at} r="4.6" fill="${filled}"/>`;
  }).join('');
}
