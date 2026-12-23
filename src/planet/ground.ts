// The dots that make the surface.
import { evenly } from './sphere.ts';
import { dotScale, type Dot } from './scene.ts';

export const createGround = (count: number): Dot[] =>
  evenly(count).map((place) => (spot, scene) => {
    const [x, y, z] = scene.turn(place);
    if (z < 0) return; // on the far side
    const { view } = scene;
    spot.x = view.x + x * view.radius;
    spot.y = view.y + y * view.radius;
    spot.size = 1.9 * dotScale(scene);
    spot.shade = 0.1;
    spot.alpha = 0.35 + z * 0.55;
  });
