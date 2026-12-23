// Landmarks never stand in front of each other, however many there are and however small the island is.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plotsFor, type Plot } from '../src/planet/plots.ts';
import { facingIsland } from '../src/planet/camera.ts';
import { turner } from '../src/planet/sphere.ts';
import type { Island } from '../src/world/types.ts';

const island = (landmarks: number, size = 0.5): Island => ({
  id: 'a', name: 'A', colour: '', sign: '', crane: false, past: false, lon: 2, lat: 0.3, size,
  landmarks: Array.from({ length: landmarks }, (_, i) => ({ title: `${i}`, drawing: 'book', line: '', page: '', tags: [], quiet: false })),
});
/** The box a landmark takes: a flag is about 2 wide and 2.5 tall, times its size. */
const box = ({ x, y, size }: Plot) => ({ left: x - size, right: x + size * 1.15, top: y - size * 2.5, bottom: y });
const touch = (a: ReturnType<typeof box>, b: typeof a) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

for (const phone of [false, true]) {
  for (const size of [0.5, 0.38, 0.3]) {
    test(`no two landmarks touch on ${phone ? 'a phone' : 'a laptop'}, on an island of size ${size}`, () => {
      for (let count = 1; count <= 20; count++) {
        const plots = plotsFor(island(count, size), phone);
        assert.equal(plots.length, count);
        plots.forEach((a, i) =>
          plots.slice(i + 1).forEach((b, j) => assert.ok(!touch(box(a), box(b)), `with ${count}, number ${i} touches ${i + 1 + j}`)),
        );
      }
    });
  }
}

test('a landmark is where its plot says when you arrive', () => {
  const here = island(5), turn = turner(facingIsland(here));
  for (const { x, y, place } of plotsFor(here, false)) {
    const [seenX, seenY, seenZ] = turn(place);
    assert.ok(Math.abs(seenX - x) < 1e-6 && Math.abs(seenY - y) < 1e-6 && seenZ > 0);
  }
});

test('only six are full size', () => {
  assert.equal(plotsFor(island(12), false).filter((p) => !p.small).length, 6);
});
