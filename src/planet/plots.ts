// Decides where each landmark stands on its island, so none is ever in front of another.
// Plots are laid out the way you see them on arrival: x goes across and y goes down, from -1 to 1.
import type { Island } from '../world/types.ts';
import { facingIsland } from './camera.ts';
import { placeAt, type Vec } from './sphere.ts';

export type Plot = {
  x: number;
  y: number;
  /** How big its landmark is, compared to the planet. */
  size: number;
  /** An older landmark: it stands in front, small. */
  small: boolean;
  place: Vec;
};

/** This many are shown at full size. The rest stand in front of them, small. */
const FULL = 6;
const SMALL_ROW = 7;
const SMALL_ROWS = 2;
/** The size of island these numbers were drawn for. A smaller island gets smaller plots. */
const DRAWN_FOR = 0.5;

export function plotsFor(island: Island, phone: boolean): Plot[] {
  const count = island.landmarks.length, full = Math.min(count, FULL);
  const scale = island.size / DRAWN_FOR, turn = facingIsland(island);

  /** Puts something in its row, with the row centred. */
  const across = (at: number, inRow: number, gap: number) => (at - (inRow - 1) / 2) * gap;
  const plot = (x: number, y: number, size: number, small: boolean): Plot => {
    // Everything moves closer to the middle of the island when the island is small.
    const middle = -Math.sin(turn.tilt + island.lat);
    const atX = x * scale, atY = middle + (y - middle) * scale;
    return { x: atX, y: atY, size: size * scale, small, place: placeAt(atX, atY, turn) };
  };

  const twoRows = full > 3;
  const back = twoRows ? Math.ceil(full / 2) : full;
  const size = twoRows ? (phone ? 0.09 : 0.1) : 0.125;

  return island.landmarks.slice(0, FULL + SMALL_ROW * SMALL_ROWS).map((_, i) => {
    if (i >= full) {
      const at = i - full, row = Math.floor(at / SMALL_ROW), inRow = Math.min(SMALL_ROW, count - full - row * SMALL_ROW);
      return plot(across(at % SMALL_ROW, inRow, 0.135), (phone ? -0.3 : -0.34) + row * 0.13, 0.042, true);
    }
    if (!twoRows) return plot(across(i, full, 0.4), -0.7, size, false);
    return i < back ? plot(across(i, back, 0.345), -0.86, size, false) : plot(across(i - back, full - back, 0.385), -0.53, size, false);
  });
}

/** Is this place behind a landmark? The ground leaves those spots empty, so the drawings stay clear. */
export const isCovered = ([x, y]: Vec, plots: Plot[]) =>
  plots.some((p) => Math.abs(x - p.x) < p.size * 1.3 && y < p.y + 0.05 && y > p.y - p.size * 2.3);
