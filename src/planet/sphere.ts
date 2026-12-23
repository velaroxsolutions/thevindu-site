// The maths of a ball. A place on the planet is three numbers: across, down and toward you, each from -1 to 1.
// Nothing in here touches the screen, so the same input always gives the same answer.

export type Vec = readonly [x: number, y: number, z: number];

/** The angle between two neighbours on a spiral that never lines up. Sunflowers grow their seeds this way. */
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export const clamp = (n: number, low = 0, high = 1) => Math.max(low, Math.min(high, n));
/** Starts slow and ends slow. Goes from 0 to 1. */
export const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));
export const mix = (from: number, to: number, share: number) => from + (to - from) * share;
/** The short way around: 350 degrees to the right is 10 to the left. */
export const shortWay = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

/** From angles, like on a map, to a place on the ball. */
export const onBall = (lon: number, lat: number): Vec => [
  Math.cos(lat) * Math.cos(lon),
  -Math.sin(lat),
  Math.cos(lat) * Math.sin(lon),
];
export const lonOf = (p: Vec) => Math.atan2(p[2], p[0]);
export const latOf = (p: Vec) => Math.asin(clamp(-p[1], -1, 1));

/** How far apart two places are, as an angle from the middle of the ball. */
export const apart = (a: Vec, b: Vec) => Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));

/** Spreads places evenly over the whole ball. */
export const evenly = (count: number): Vec[] =>
  Array.from({ length: count }, (_, i) => {
    const y = 1 - (i / (count - 1)) * 2;
    const out = Math.sqrt(1 - y * y);
    return [Math.cos(GOLDEN * i) * out, y, Math.sin(GOLDEN * i) * out];
  });

/** How the ball is turned: `yaw` spins it like a globe, `tilt` leans it toward you. */
export type Turn = { yaw: number; tilt: number };

/** The turn that brings a longitude to the front. */
export const facing = (lon: number) => Math.PI / 2 - lon;

/** Gives a function that turns places. The slow part is done once, not once per dot. */
export function turner({ yaw, tilt }: Turn): (p: Vec) => Vec {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
  return ([px, py, pz]) => {
    const x = px * cy - pz * sy;
    const z = px * sy + pz * cy;
    return [x, py * ct - z * st, py * st + z * ct];
  };
}

/** The other way around: which place on the ball is at this spot, seen from the front. */
export function placeAt(x: number, y: number, { yaw, tilt }: Turn): Vec {
  const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
  const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
  const back = -y * st + z * ct;
  return [x * cy + back * sy, y * ct + z * st, -x * sy + back * cy];
}
