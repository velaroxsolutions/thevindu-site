// Decides where the planet sits on the screen and which way it's turned.
import { clamp, facing } from './sphere.ts';
import type { Scene, View } from './scene.ts';

/** How fast the planet spins by itself, in turns of about 6.3 per second. */
const SPIN = 0.13;
const PHONE = 900;

export function createCamera(headline: HTMLElement) {
  /** Which way the front page looks: the longitude in front, and how far it leans. */
  const front = { lon: 1.75, lean: 0.3 };

  /** On phones, the planet takes exactly the room between the menu and the headline. */
  const frontView = ({ width, height }: Scene): View => {
    const turn = { yaw: facing(front.lon), tilt: front.lean };
    if (width >= PHONE) return { ...turn, x: width * 0.55, y: height * 0.53, radius: Math.min(height * 0.37, width * 0.3) };

    const top = 128;
    const bottom = headline.getBoundingClientRect().top + scrollY - 8;
    const radius = Math.max(70, Math.min(width * 0.4, (bottom - top) / 2.08));
    const spare = Math.max(0, (bottom - top - 2.08 * radius) / 2);
    return { ...turn, x: width * 0.5, y: Math.max(bottom - radius - spare, top + radius), radius };
  };

  return {
    /** Turns the planet by hand. */
    turn(across: number, down: number) {
      front.lon += across;
      front.lean = clamp(front.lean - down, -0.9, 1);
    },
    /** Lets it spin by itself, at its own speed or at the speed it was thrown. `hold` keeps it still. */
    spin(scene: Scene, thrown: number, hold: boolean) {
      front.lon += (thrown - (hold ? 0 : SPIN)) * scene.seconds;
    },
    update(scene: Scene) {
      scene.setView(frontView(scene));
    },
  };
}
