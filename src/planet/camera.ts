// Decides where the planet sits on the screen and which way it's turned, at every stop and in between.
import type { Island } from '../world/types.ts';
import { clamp, facing, mix, shortWay } from './sphere.ts';
import type { Scene, View } from './scene.ts';
import type { Position, Stop } from './stops.ts';

/** How fast the planet spins by itself. A whole turn is about 6.3. */
const SPIN = 0.13;
/** How far an island is stood up on the horizon when you arrive, so its landmarks point up. */
export const STANDING = 0.86;
export const isPhone = (width: number) => width < 900;

/** The turn that brings an island up front. */
export const facingIsland = ({ lon, lat }: Island) => ({ yaw: facing(lon), tilt: STANDING - lat });

export function createCamera(islands: Island[], headline: HTMLElement) {
  /** Which way the front page looks: the longitude in front, and how far it leans. */
  const front = { lon: 1.75, lean: 0.3 };
  /** Where the timeline wants the front page to look, and how big the planet is by then. */
  let aim: { lon: number; lean: number } | null = null;
  let size = 1;
  /** How far a hand has turned an island. It springs back when you let go. */
  const nudge = { yaw: 0, tilt: 0 };
  let now: View | null = null;
  let onFront = true;

  /** On phones, the planet takes exactly the room between the menu and the headline. */
  const frontView = ({ width, height }: Scene): View => {
    const turn = { yaw: facing(front.lon), tilt: front.lean };
    if (!isPhone(width)) return { ...turn, x: width * 0.55, y: height * 0.53, radius: Math.min(height * 0.37, width * 0.3) * size };

    const top = 128;
    const bottom = headline.getBoundingClientRect().top + scrollY - 8;
    const radius = Math.max(70, Math.min(width * 0.4, (bottom - top) / 2.08));
    const spare = Math.max(0, (bottom - top - 2.08 * radius) / 2);
    return { ...turn, x: width * 0.5, y: Math.max(bottom - radius - spare, top + radius), radius: radius * size };
  };

  /** Next to the side screen, or above it on phones. */
  const islandView = (island: Island, onRight: boolean, { width, height }: Scene): View => {
    const turn = facingIsland(island);
    if (isPhone(width)) {
      const radius = Math.min(width * 0.8, height * 0.37);
      return { ...turn, x: width * 0.5, y: height * 0.355 + radius * 0.76, radius };
    }
    const radius = Math.min(height * 0.68, width * 0.44);
    return { ...turn, x: width * (onRight ? 0.73 : 0.27), y: height * 0.6 + radius * 0.76, radius };
  };

  const viewAt = (stop: Stop, scene: Scene): View => {
    if (stop.island >= 0) return islandView(islands[stop.island], stop.element.classList.contains('left'), scene);
    if (stop.id === 'end') {
      // The planet shrinks away while its dots become the ring.
      const last = islands.filter((i) => !i.past).at(-1)!;
      return { x: scene.width * 0.5, y: scene.height * 0.45, radius: 1, yaw: facing(last.lon), tilt: 0.3 };
    }
    return frontView(scene);
  };

  return {
    /** Turns the planet by hand. */
    turn(across: number, down: number) {
      aim = null;
      if (onFront) {
        front.lon += across;
        front.lean = clamp(front.lean - down, -0.9, 1);
      } else {
        nudge.yaw = clamp(nudge.yaw - across, -0.9, 0.9);
        nudge.tilt = clamp(nudge.tilt - down, -0.4, 0.4);
      }
    },

    /** Looks at an island from the front page, for the timeline. */
    lookAt(island: Island | null) {
      aim = island && { lon: island.lon, lean: island.past ? 0.42 - island.lat : 0.3 };
      if (!island && front.lean < 0) front.lean = 0.3;
    },

    /** What the planet does by itself. `thrown` is the speed it was let go at, and `hold` keeps it still. */
    drift(scene: Scene, thrown: number, hold: boolean) {
      if (onFront && aim) {
        front.lon += shortWay(aim.lon - front.lon) * scene.ease(3.2);
        front.lean = mix(front.lean, aim.lean, scene.ease(3.2));
      } else if (onFront) {
        front.lon += (thrown - (hold ? 0 : SPIN)) * scene.seconds;
      }
      nudge.yaw *= 1 - scene.ease(2.2);
      nudge.tilt *= 1 - scene.ease(2.2);
    },

    /** Moves toward where the page is. `share` is how much of the planet's story has happened. The answer says if it has arrived. */
    update(scene: Scene, { from, to, along, at }: Position, holding: boolean, share: number) {
      size = mix(size, 0.72 + 0.28 * share, scene.ease(5));
      onFront = at.id === 'front';
      const a = viewAt(from, scene), b = viewAt(to, scene);
      const goal: View = {
        x: mix(a.x, b.x, along),
        y: mix(a.y, b.y, along),
        radius: mix(a.radius, b.radius, along),
        yaw: a.yaw + shortWay(b.yaw - a.yaw) * along + nudge.yaw,
        tilt: mix(a.tilt, b.tilt, along) + nudge.tilt,
      };
      now ??= goal;
      const step = scene.ease(holding ? 30 : 9);
      now = {
        x: mix(now.x, goal.x, step),
        y: mix(now.y, goal.y, step),
        radius: mix(now.radius, goal.radius, step),
        yaw: now.yaw + shortWay(goal.yaw - now.yaw) * step,
        tilt: mix(now.tilt, goal.tilt, step),
      };
      scene.setView(now);
      return Math.abs(shortWay(goal.yaw - now.yaw)) < 0.12;
    },
  };
}
