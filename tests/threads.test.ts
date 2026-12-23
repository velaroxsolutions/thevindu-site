import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arc } from '../src/planet/threads.ts';
import { apart, onBall } from '../src/planet/sphere.ts';

const a = onBall(0.2, 0.1), b = onBall(1.6, -0.3);
const near = (x: number, y: number) => assert.ok(Math.abs(x - y) < 1e-6, `${x} is not ${y}`);

test('a thread starts and ends at its landmarks', () => {
  const thread = arc(a, b);
  thread[0].place.forEach((n, i) => near(n, a[i]));
  thread.at(-1)!.place.forEach((n, i) => near(n, b[i]));
});

test('it goes over the ground, never through it', () => {
  for (const { place } of arc(a, b)) assert.ok(Math.hypot(...place) >= 1 - 1e-9);
});

test('its dots are evenly spread', () => {
  const steps = arc(a, b).map(({ place }, i, all) => {
    const size = (p: typeof place) => p.map((n) => n / Math.hypot(...p)) as unknown as typeof place;
    return i ? apart(size(all[i - 1].place), size(place)) : null;
  }).slice(1) as number[];
  steps.forEach((step) => near(step, steps[0]));
});
