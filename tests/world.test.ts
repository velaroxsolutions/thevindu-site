// The World gets built right, and it keeps working when islands are added or removed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as words from '../src/check/words.ts';
import { buildWorld, type Facts } from '../src/world/build.ts';
import { distance, placeIslands } from '../src/world/places.ts';

const lesson = { id: 'a-lesson', data: { title: 'A lesson', date: new Date('2026-12-21'), tags: [] } };
const facts = (): Facts => ({
  islands: words.islands(),
  threads: { says: 'connects to', pairs: [] },
  drawings: words.drawings(),
  projects: words.projects(),
  lessons: [lesson],
  research: [],
});
const island = (id: string) => ({ ...words.islands()[0], id, items: [{ ...words.islands()[0].items[0], title: id }] });

for (const [now, past] of [[1, 0], [2, 0], [5, 1], [6, 1], [7, 1], [8, 2], [12, 1]]) {
  test(`${now} islands and ${past} past ones don't overlap`, () => {
    const places = placeIslands(now, past);
    assert.equal(places.length, now + past);
    places.forEach((a, i) =>
      places.slice(i + 1).forEach((b) => assert.ok(distance(a, b) >= a.size + b.size, 'two islands touch')),
    );
  });
}

test('too many islands stops the build', () => {
  assert.throws(() => placeIslands(60), /60 islands don't fit/);
});

test('a new island only needs one entry', () => {
  const world = buildWorld({ ...facts(), islands: [...words.islands(), island('music'), island('travel')] });
  assert.equal(world.islands.length, words.islands().length + 2);
  assert.ok(world.islands.find((i) => i.id === 'travel')?.landmarks.length);
});

test('an island can be taken away', () => {
  const world = buildWorld({ ...facts(), islands: words.islands().filter((i) => i.id !== 'research') });
  assert.ok(!world.islands.some((i) => i.id === 'research'));
});

test('a post becomes a landmark with its month', () => {
  const [tree] = buildWorld(facts()).islands.find((i) => i.id === 'lessons')!.landmarks;
  assert.deepEqual([tree.page, tree.since, tree.drawing], ['/lessons/a-lesson', '2026-12', 'oak']);
});

test('everything on a past island disappears one day', () => {
  for (const { past, landmarks } of buildWorld(facts()).islands) {
    for (const landmark of landmarks) assert.equal(Boolean(landmark.until), past, landmark.title);
  }
});

test('a thread to nowhere stops the build and says which one', () => {
  const threads = { says: 'connects to', pairs: [['Aperis', 'Nothing']] as [string, string][] };
  assert.throws(() => buildWorld({ ...facts(), threads }), /threads\.yaml: a thread goes to "Nothing"/);
});

test('a drawing that does not exist stops the build', () => {
  const islands = [{ ...island('music'), sign: 'guitar' }];
  assert.throws(() => buildWorld({ ...facts(), islands }), /no drawing called "guitar"/);
});

test('two islands with the same id stops the build', () => {
  assert.throws(() => buildWorld({ ...facts(), islands: [island('a'), island('a')] }), /two islands have the id "a"/);
});
