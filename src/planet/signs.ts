// The front page shows one sign per island, with the island's name under it.
import type { Island } from '../world/types.ts';
import { hidden, raise } from './landmarks.ts';
import { colourOf, wake, type Dot, type Scene } from './scene.ts';
import { clamp, mix, onBall } from './sphere.ts';

/** How big a sign is, compared to the planet. */
const SIZE = 0.165;

export function createSigns(layer: HTMLElement, islands: Island[], headline: HTMLElement) {
  const signs = islands
    .filter((island) => !island.past)
    .map((island) => {
      const place = onBall(island.lon, island.lat), showing = hidden();
      const name = document.createElement('a');
      name.className = 'island-name';
      name.href = `#${island.id}`;
      name.textContent = island.name;
      name.draggable = false;
      name.style.setProperty('--colour', island.colour);
      layer.append(name);
      const light = (on: boolean) => () => {
        showing.lit = on;
        wake();
      };
      name.addEventListener('pointerenter', light(true));
      name.addEventListener('pointerleave', light(false));
      return { place, showing, name, dots: raise({ drawing: island.sign, place, size: SIZE, colour: colourOf(island.colour), showing }) };
    });

  return {
    dots: signs.flatMap((s): Dot[] => s.dots),
    /** True while someone points at a name, so it doesn't turn away from them. */
    get pointedAt() {
      return signs.some((s) => s.showing.lit);
    },
    update(scene: Scene, on: boolean) {
      const { view, width } = scene;
      const words = textBox(headline);
      const taken: { x: number; y: number; width: number }[] = [];

      // The nearest names go first, so a name further back gives way.
      const nearest = signs.map((sign) => ({ ...sign, at: scene.turn(sign.place) })).sort((a, b) => b.at[2] - a.at[2]);
      for (const { showing, name, at } of nearest) {
        showing.out = mix(showing.out, on ? 1 : 0, scene.ease(7));

        const wide = name.offsetWidth;
        const x = clamp(view.x + at[0] * view.radius - wide / 2, 10, width - wide - 10);
        const y = view.y + at[1] * view.radius + 26;
        const free =
          !(x < words.right && y > words.top) &&
          !taken.some((t) => Math.abs(t.y - y) < 40 && x < t.x + t.width + 8 && t.x < x + wide + 8);
        const show = on && free && at[2] > 0.02 && showing.out > 0.5;

        name.classList.toggle('shown', show);
        if (!show) continue;
        taken.push({ x, y, width: wide });
        name.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translateY(-50%)`;
        name.style.setProperty('--sign', `${(SIZE * view.radius * 2.5).toFixed(0)}px`);
      }
    },
  };
}

/** The room the headline's letters take, with a little air around them. */
function textBox(headline: HTMLElement) {
  const letters = document.createRange();
  letters.selectNodeContents(headline);
  const { right, top } = letters.getBoundingClientRect();
  return { right: right + 10, top: top - 30 };
}
