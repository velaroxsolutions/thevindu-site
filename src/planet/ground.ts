// The dots that make the sea and the islands.
import type { Island } from '../world/types.ts';
import { apart, evenly, latOf, lonOf, mix, onBall, type Vec } from './sphere.ts';
import { grownAt, type Moment } from './timeline.ts';
import { colourOf, dotScale, type Dot, type Scene, type Spot } from './scene.ts';

/** `covered` says which places stay empty, because a landmark stands in front of them. */
export function createGround(islands: Island[], count: number, covered: (place: Vec, island: number) => boolean) {
  /** How much of each island is above the water, from 0 to 1. */
  const grown = islands.map((island) => grownAt(island, null));
  /** The island you're at, or -1. The others fade a little. */
  let focus = -1;
  const middles = islands.map((i) => onBall(i.lon, i.lat));
  const colours = islands.map((i) => colourOf(i.colour));

  const dots = evenly(count).flatMap((place, i): Dot[] => {
    const { island, out } = islandUnder(place, islands, middles);
    if (island < 0) return i % 2 ? [] : [sea(place)]; // the sea has half as many dots
    if (covered(place, island)) return [];

    const water = sea(place), colour = colours[island], glimmer = Math.random() * 6.3;
    return [
      (spot, scene) => {
        if (out > grown[island]) return water(spot, scene);
        const z = surface(place, spot, scene);
        if (z < 0) return;
        spot.size = (2.6 + z * 1.1 + Math.sin(scene.time * 1.5 + glimmer) * 0.35) * dotScale(scene);
        spot.shade = 0.6;
        spot.alpha = focus < 0 || focus === island ? 0.35 + z * 0.65 : 0.3;
        spot.strength = 0.96;
        [spot.tint[0], spot.tint[1], spot.tint[2]] = colour;
      },
    ];
  });
  return {
    dots,
    grown,
    /** `at` is the island you're at, or -1. */
    update(scene: Scene, at: number, moment: Moment) {
      focus = at;
      islands.forEach((island, i) => (grown[i] = mix(grown[i], grownAt(island, moment), scene.ease(5))));
    },
  };
}

/** Which island a place belongs to, or -1 for the sea. `out` is 0 in the middle of the island and 1 at its beach. */
export function islandUnder(place: Vec, islands: Island[], middles: Vec[]) {
  const lon = lonOf(place), lat = latOf(place);
  let island = -1, out = 1;
  middles.forEach((middle, i) => {
    // Each island gets its own beach, so none is a perfect circle.
    const shape = i * 2.6 + 1.3;
    const beach = islands[i].size * (1 + 0.16 * Math.sin(3 * lon + shape) + 0.1 * Math.sin(5 * lat + 2 * shape));
    const distance = apart(place, middle) / beach;
    if (distance < out) [island, out] = [i, distance];
  });
  return { island, out };
}

const sea = (place: Vec): Dot => (spot, scene) => {
  const z = surface(place, spot, scene);
  if (z < 0) return;
  spot.size = 1.9 * dotScale(scene);
  spot.shade = 0.1;
  spot.alpha = 0.35 + z * 0.55;
};

/** Puts a dot on the surface. The answer says how much it faces you: below 0 it's on the far side. */
function surface(place: Vec, spot: Spot, { turn, view }: Scene) {
  const [x, y, z] = turn(place);
  spot.x = view.x + x * view.radius;
  spot.y = view.y + y * view.radius;
  return z;
}
