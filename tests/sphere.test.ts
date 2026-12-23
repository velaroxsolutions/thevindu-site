// The maths of the ball.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apart, evenly, facing, latOf, lonOf, onBall, placeAt, shortWay, turner, type Vec } from '../src/planet/sphere.ts';

const near = (a: number, b: number, message?: string) => assert.ok(Math.abs(a - b) < 1e-6, message ?? `${a} is not ${b}`);

test('every dot is on the surface', () => {
  for (const [x, y, z] of evenly(500)) near(Math.hypot(x, y, z), 1);
});

test('the dots are spread evenly', () => {
  const dots = evenly(400);
  const closest = dots.slice(20, 380).map((p) => Math.min(...dots.filter((q) => q !== p).map((q) => apart(p, q))));
  assert.ok(Math.max(...closest) / Math.min(...closest) < 1.3);
});

test('angles go to a place and back', () => {
  const p = onBall(0.7, -0.4);
  near(lonOf(p), 0.7);
  near(latOf(p), -0.4);
});

test('facing a longitude brings it to the front', () => {
  const [x, y, z] = turner({ yaw: facing(2.1), tilt: 0 })(onBall(2.1, 0));
  near(x, 0);
  near(y, 0);
  near(z, 1);
});

test('placeAt undoes a turn', () => {
  const turn = { yaw: 0.9, tilt: 0.5 };
  const place = placeAt(0.3, -0.2, turn);
  const [x, y] = turner(turn)(place);
  near(x, 0.3);
  near(y, -0.2);
});

test('turning never changes how far apart things are', () => {
  const turn = turner({ yaw: 1.3, tilt: -0.6 });
  const [a, b]: Vec[] = [onBall(0.2, 0.1), onBall(1.1, 0.7)];
  near(apart(turn(a), turn(b)), apart(a, b));
});

test('it always turns the short way', () => {
  near(shortWay(Math.PI * 2 - 0.1), -0.1);
});
