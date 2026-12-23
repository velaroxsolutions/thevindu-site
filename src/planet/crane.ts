// The crane on the Now island. It turns while things are being built.
import { dotScale, type Colour, type Dot } from './scene.ts';
import { facingIsland } from './camera.ts';
import { mix, placeAt } from './sphere.ts';
import type { Island } from '../world/types.ts';
import type { Scene } from './scene.ts';

export function createCrane(island: Island, colour: Colour) {
  const place = placeAt(0.172, -0.95, facingIsland(island));
  let out = 0;

  /** `turns` is true for the arm, which swings around the mast. */
  const dot = (across: number, up: number, turns = false): Dot => (spot, scene) => {
    if (out < 0.02) return;
    const [x, y, z] = scene.turn(place);
    if (z < 0) return;
    const { view } = scene, swing = turns ? Math.cos(scene.time * 0.35) : 1;
    spot.x = view.x + (x + across * swing) * view.radius;
    spot.y = view.y + (y - up * out) * view.radius;
    spot.size = 2.75 * dotScale(scene);
    spot.shade = 0.9;
    spot.alpha = out;
    [spot.tint[0], spot.tint[1], spot.tint[2]] = colour;
    spot.strength = 0.62;
  };
  const row = (from: number, to: number, gap: number) => Array.from({ length: Math.ceil((to - from) / gap) }, (_, i) => from + i * gap);

  return {
    dots: [
      ...row(0, 0.33, 0.0125).flatMap((up) => [dot(0.008, up), dot(-0.008, up)]),
      ...row(-0.08, 0.25, 0.0115).map((across) => dot(across, 0.33, true)),
      ...row(0.25, 0.32, 0.0125).map((up) => dot(0.2, up, true)),
    ],
    update(scene: Scene, on: boolean) {
      out = mix(out, on ? 1 : 0, scene.ease(7));
    },
  };
}
