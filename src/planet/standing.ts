// Everything that stands on the islands: when it shows, its name, and the row it belongs to on the side screen.
import type { Island, Landmark } from '../world/types.ts';
import { hidden, raise } from './landmarks.ts';
import type { Plot } from './plots.ts';
import { colourOf, wake, type Dot, type Scene } from './scene.ts';
import { mix } from './sphere.ts';

/** How long something you flew to stays lit, in seconds, while the page settles. */
const STAY = 1.5;

export type Standing = ReturnType<typeof createStanding>;

type Timeline = { open: boolean; exists: (landmark: Landmark) => boolean };

export function createStanding(layer: HTMLElement, islands: Island[], plots: Plot[][]) {
  const all = islands.flatMap((island, number) =>
    plots[number].map((plot, i) => {
      const landmark = island.landmarks[i], showing = hidden();
      const name = nameTag(landmark);
      layer.append(name);
      const { place, size, small } = plot;
      return {
        landmark, island: number, plot, showing, name,
        row: document.querySelector<HTMLElement>(`#${island.id} [data-landmark="${CSS.escape(landmark.title)}"]`),
        dots: raise({ drawing: landmark.drawing, place, size, small, colour: colourOf(island.colour), showing }),
      };
    }),
  );

  /** The landmark someone points at, or -1. */
  let lit = -1;
  /** The landmark you're flying to, or -1, and until when it stays lit after landing. */
  let flyingTo = -1, stayUntil = 0;
  const light = (n: number) => {
    lit = n;
    all.forEach(({ row, name, showing }, i) => {
      showing.lit = i === n;
      name.classList.toggle('lit', i === n);
      row?.classList.toggle('lit', i === n);
    });
    wake();
  };
  // Pointing at a landmark lights up its row, and pointing at a row lights up its landmark.
  all.forEach(({ name, row }, n) => {
    for (const element of [name, row]) {
      element?.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && light(n));
      element?.addEventListener('pointerleave', () => performance.now() > stayUntil && light(-1));
      element?.addEventListener('focusin', () => light(n));
      element?.addEventListener('focusout', () => light(-1));
    }
    // On the front page, a landmark first flies you to its island.
    name.addEventListener('click', (event) => {
      if (document.documentElement.dataset.at !== 'front' || event.metaKey || event.ctrlKey || islands[all[n].island].past) return;
      event.preventDefault();
      standing.flyTo(n);
    });
  });

  const land = (n: number) => {
    flyingTo = -1;
    stayUntil = performance.now() + STAY * 1000;
    light(n);
  };

  const standing = {
    landmarks: all.map(({ landmark, island, plot }) => ({ title: landmark.title, island, place: plot.place })),
    get lit() {
      return lit;
    },
    /** Flies to a landmark's island and lights the landmark up on arrival. */
    flyTo(n: number) {
      light(-1);
      flyingTo = n;
      document.getElementById(islands[all[n].island].id)?.scrollIntoView();
      wake();
    },
    dots: all.flatMap((s): Dot[] => s.dots),
    /** `at` is the island you're at, or -1. Names only show once you've `arrived`. */
    update(scene: Scene, at: number, arrived: boolean, timeline: Timeline) {
      if (flyingTo >= 0 && arrived && all[flyingTo].island === at) land(flyingTo);
      const { view, width, height } = scene;
      const taken: { x: number; y: number; width: number }[] = [];

      all.forEach(({ landmark, island, plot, showing, name }, n) => {
        const stands = (at >= 0 || timeline.open) && timeline.exists(landmark);
        showing.out = mix(showing.out, stands ? 1 : 0, scene.ease(7));
        showing.faded = (at >= 0 && island !== at) || (lit >= 0 && lit !== n);

        const [px, py, pz] = scene.turn(plot.place);
        const wide = name.offsetWidth;
        const x = view.x + px * view.radius - wide / 2, y = view.y + py * view.radius + 7;
        const onScreen = x > 2 && x + wide < width - 2 && y > 74 && y < height - 30;
        // On the front page, names wait until someone points at them, so they can't get in each other's way.
        const quiet = plot.small || at < 0;
        const free = quiet || !taken.some((t) => Math.abs(t.y - y) < 20 && x < t.x + t.width && t.x < x + wide);
        const near = at < 0 ? pz > 0.15 : island === at && arrived;
        const show = stands && near && onScreen && free;

        name.classList.toggle('shown', show);
        name.classList.toggle('quiet', quiet);
        if (!show) return;
        if (!quiet) taken.push({ x, y, width: wide });
        name.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        name.style.setProperty('--sign', `${(plot.size * view.radius * 2.4).toFixed(0)}px`);
      });
    },
  };
  return standing;
}

function nameTag({ title, page }: Landmark) {
  const name = document.createElement('a');
  name.className = 'landmark-name';
  name.href = page;
  name.textContent = title;
  name.draggable = false;
  name.tabIndex = -1; // the side screen has the same links, in a better order for the keyboard
  return name;
}
