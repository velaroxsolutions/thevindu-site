// Finds a spot on the planet for every island. Nothing here counts on there being five.
import type { Place } from './types.ts';

const TURN = Math.PI * 2;
const BIGGEST = 0.5;
const SMALLEST = 0.3;
/** How much of the gap between two islands each one may fill. */
const SHARE = 0.42;
/** The first island's place. The planet starts out facing it. */
const START = 1.5;

type Point = { lon: number; lat: number };

/** The angle between two places, seen from the middle of the planet. */
export const distance = (a: Point, b: Point) =>
  Math.acos(
    Math.min(1, Math.sin(a.lat) * Math.sin(b.lat) + Math.cos(a.lat) * Math.cos(b.lat) * Math.cos(a.lon - b.lon)),
  );

const nearest = (p: Point, others: Point[]) => Math.min(...others.map((o) => distance(p, o)));
const gap = (points: Point[]) => Math.min(...points.map((p, i) => nearest(p, points.filter((_, j) => j !== i))));

/** Islands go around the middle in a zigzag. More islands means a wider zigzag, so they keep their distance. */
function around(count: number): Point[] {
  if (count === 1) return [{ lon: START, lat: 0.1 }];
  const slots = count > 6 ? count + (count % 2) : count;
  const zigzag = (width: number) =>
    Array.from({ length: count }, (_, i) => ({ lon: START + (i * TURN) / slots, lat: 0.1 + (i % 2 ? width : -width) }));

  let best = zigzag(0.2);
  for (let width = 0.25; width <= 0.65 && gap(best) < 1.2; width += 0.05) {
    if (gap(zigzag(width)) > gap(best)) best = zigzag(width);
  }
  return best;
}

/** The emptiest place left on the planet, looking at the top first. */
function emptiest(taken: Point[]): Point {
  let best: Point = { lon: START, lat: 1 };
  for (let lat = 1.2; lat >= -1.2; lat -= 0.1) {
    for (let lon = 0; lon < TURN; lon += 0.1) {
      if (nearest({ lon, lat }, taken) > nearest(best, taken) + 0.02) best = { lon, lat };
    }
  }
  return best;
}

/** Places for `now` islands that are always there, then `past` ones that only exist on the timeline. */
export function placeIslands(now: number, past = 0): Place[] {
  const points = around(now);
  for (let i = 0; i < past; i++) points.push(emptiest(points));

  const size = points.length === 1 ? BIGGEST : Math.min(BIGGEST, gap(points) * SHARE);
  if (size < SMALLEST) {
    throw new Error(`src/words/islands.yaml: ${points.length} islands don't fit on the planet without overlapping`);
  }
  return points.map((p) => ({ ...p, size }));
}
