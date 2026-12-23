// Builds one landmark out of dots: a tree, or a flag with a drawing on it.
import { draw, isTree } from './drawings.ts';
import { dotScale, type Colour, type Dot } from './scene.ts';
import type { Vec } from './sphere.ts';

/** How a landmark looks right now. Whoever raised it changes these, and its dots follow. */
export type Showing = {
  /** 0 is gone, 1 is fully up. In between, it's growing. */
  out: number;
  /** Someone is pointing at it. */
  lit: boolean;
  /** Something else is more important right now. */
  faded: boolean;
};
export const hidden = (): Showing => ({ out: 0, lit: false, faded: false });

export type Stand = {
  drawing: string;
  /** Where it stands, and how big it is compared to the planet. */
  place: Vec;
  size: number;
  colour: Colour;
  /** An older landmark: smaller, and simpler. */
  small?: boolean;
  showing: Showing;
};

type Part = 'tree' | 'pole' | 'cloth' | 'mark';
/** How much a flag moves in the wind. */
const WIND = 0.07;
const WHITE: Colour = [255, 255, 255];

export function raise(stand: Stand): Dot[] {
  const { drawing, small = false } = stand;
  if (isTree(drawing)) {
    return draw(drawing, small ? 1.7 : 1).map(([across, up]) => dotOn(stand, 'tree', across, up, small ? 0.0075 : 0));
  }

  const top = small ? 2 : 2.4, bottom = small ? 1 : 0.86, gap = small ? 0.34 : 0.15;
  const dots: Dot[] = [];
  for (let up = 0; up <= top + 0.12; up += small ? 0.2 : 0.085) dots.push(dotOn(stand, 'pole', -0.98, up, small ? 0.009 : 0.0115));

  const columns = Math.round(2.05 / gap), rows = Math.round((top - bottom) / gap);
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const across = -0.92 + (column / columns) * 2.05, up = bottom + (row / rows) * (top - bottom);
      dots.push(dotOn(stand, 'cloth', across, up, gap * 1.9 * stand.size));
    }
  }
  if (!small) {
    for (const [across, up] of draw(drawing, 1.45)) {
      dots.push(dotOn(stand, 'mark', 0.1 + across * 0.68, 1.63 + (up - 0.95) * 0.66, 0.105 * stand.size));
    }
  }
  return dots;
}

/** One dot of a landmark. `across` and `up` start from where it stands. A `size` of 0 follows the size of the other dots. */
function dotOn({ place, size: scale, colour, showing }: Stand, part: Part, across: number, up: number, size: number): Dot {
  const flies = part === 'cloth' || part === 'mark';
  const shift = place[0] * 40;

  return (spot, scene) => {
    const { out, lit, faded } = showing;
    if (out < 0.02) return;
    const [x, y, z] = scene.turn(place);

    // Up is away from the middle of the planet, but mostly just up, so nothing hangs upside down.
    const reach = Math.hypot(x * 0.4, y * 0.4 - 0.8);
    const upX = (x * 0.4) / reach, upY = (y * 0.4 - 0.8) / reach;

    const wind = flies ? Math.sin(scene.time * 2.2 - across * scale * 34 + shift) : 0;
    const a = across * scale * out, h = (up + wind * WIND) * scale * out;
    const atX = x - upY * a + upX * h, atY = y + upX * a + upY * h;
    if (z < 0 && atX ** 2 + atY ** 2 < 1) return; // behind the planet

    const { view } = scene;
    spot.x = view.x + atX * view.radius;
    spot.y = view.y + atY * view.radius;
    spot.alpha = faded ? 0.3 : 1;
    spot.shade = 0.62 + Math.max(0, z) * 0.38;
    spot.size = size ? size * view.radius * out * (faded && part !== 'mark' ? 0.42 : 1) : (lit ? 3.3 : 2.75) * dotScale(scene);

    // Cloth gets lighter and darker where it folds.
    const fold = part === 'cloth' ? 0.86 + wind * 0.13 : 1;
    const [red, green, blue] = part === 'mark' ? WHITE : colour;
    spot.tint[0] = red * fold;
    spot.tint[1] = green * fold;
    spot.tint[2] = blue * fold;
    spot.strength = flies ? 1 : 0.62;
  };
}
