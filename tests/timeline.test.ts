// The same World, at different dates.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { islands, drawings, projects, threads } from '../src/check/words.ts';
import { buildWorld } from '../src/world/build.ts';
import { caption, datesOf, existsAt, grownAt, newAt } from '../src/planet/timeline.ts';

const real = buildWorld({ islands: islands(), drawings: drawings(), projects: projects(), lessons: [], research: [], threads: { ...threads(), pairs: [] } }).islands;
const thing = (since?: string, until?: string) => ({ title: '', drawing: '', line: '', page: '', tags: [], quiet: false, since, until });
const dates = datesOf(real, '2026-12');
const early = real.find((i) => i.past)!;

test('something exists from its date on', () => {
  assert.equal(existsAt(thing('2026-04'), '2026-03'), false);
  assert.equal(existsAt(thing('2026-04'), '2026-04'), true);
  assert.equal(existsAt(thing('2026-04'), null), true);
});
test('a year counts from its first day', () => assert.equal(existsAt(thing('2019'), '2019-01'), true));
test('without a date it only exists at Now', () => {
  assert.equal(existsAt(thing(), '2026-04'), false);
  assert.equal(existsAt(thing(), null), true);
});
test('something that ended is gone from that date on, and at Now', () => {
  assert.equal(existsAt(thing('2018', '2023-10'), '2023-09'), true);
  assert.equal(existsAt(thing('2018', '2023-10'), '2023-10'), false);
  assert.equal(existsAt(thing('2018', '2023-10'), null), false);
});
test('the dates go from old to new, and none is this month or later', () => {
  assert.deepEqual(dates, [...dates].sort());
  assert.equal(dates[0], '2018');
  assert.ok(dates.every((d) => d < '2026-12'));
});
test('Growing up is there until university, and never at Now', () => {
  assert.ok(grownAt(early, '2022') > 0);
  assert.equal(grownAt(early, '2025-07'), 0);
  assert.equal(grownAt(early, null), 0);
});
test('every island is whole at Now', () => {
  for (const i of real) if (!i.past && i.landmarks.length) assert.equal(grownAt(i, null), 1, i.name);
});
test('every date has something new, and a caption without quiet things', () => {
  for (const date of dates) assert.ok(newAt(real, date).length, date);
  assert.equal(caption(real, '2018'), '2018: Chess champions');
  assert.match(caption(real, '2023-09'), /^Sept?\.? 2023: UAlberta$/);
});
