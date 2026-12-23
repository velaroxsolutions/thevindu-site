// Live numbers are read right, and hide when something goes wrong.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startOf } from '../src/live/french.ts';
import { githubYear, readProfile } from '../src/live/github.ts';
import { islands, drawings, projects } from '../src/check/words.ts';
import { buildWorld } from '../src/world/build.ts';

/** The way GitHub writes its squares. */
const page = (days: number) =>
  `<h2>1,161 contributions in the last year</h2><table>${Array.from({ length: days }, (_, i) => {
    const date = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
    return `<td class="ContributionCalendar-day" data-level="${i % 5}" id="day-${i}" data-date="${date}"></td>
      <tool-tip for="day-${i}">${i % 5 ? `${i % 5} contribution${i % 5 > 1 ? 's' : ''}` : 'No contributions'} on that day.</tool-tip>`;
  }).join('')}</table>`;

test('the GitHub page is read right', () => {
  const year = readProfile(page(366))!;
  assert.equal(year.total, 1161);
  assert.equal(year.days.length, 366);
  assert.deepEqual(year.days.slice(0, 3).map((d) => [d.level, d.count]), [[0, 0], [1, 1], [2, 2]]);
});

test('a page that looks different gives nothing, not a wrong number', () => {
  assert.equal(readProfile('<html>Please log in</html>'), null);
  assert.equal(readProfile(page(20)), null);
});

test('a website that is down gives nothing', async () => {
  delete process.env.GITHUB_TOKEN;
  const real = globalThis.fetch, warn = console.warn;
  let tries = 0;
  globalThis.fetch = async () => (tries++, new Response('', { status: 500 }));
  console.warn = () => {};
  try {
    assert.equal(await githubYear('someone'), null);
    assert.equal(tries, 2, 'it tries twice');
  } finally {
    globalThis.fetch = real;
    console.warn = warn;
  }
});

test('the French flag goes up in the month the streak began', () => {
  assert.equal(startOf(729, new Date('2026-12-21')), '2024-12');
  const build = (french?: string) =>
    buildWorld({ islands: islands(), drawings: drawings(), projects: projects(), lessons: [], research: [], threads: { says: 'a', pairs: [] }, french })
      .islands.flatMap((i) => i.landmarks).find((l) => l.title === 'French')!;
  assert.equal(build('2024-12').since, '2024-12');
  assert.equal(build().since, undefined);
});
