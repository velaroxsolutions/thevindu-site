// Starts the planet, and draws a new picture for every frame.
import type { World } from '../world/types.ts';
import { createCamera, facingIsland, isPhone } from './camera.ts';
import { createCrane } from './crane.ts';
import { createGround } from './ground.ts';
import { createHands } from './hands.ts';
import { spellName } from './name.ts';
import { createPainter } from './paint.ts';
import { isCovered, plotsFor } from './plots.ts';
import { createRing } from './ring.ts';
import { colourOf, Scene } from './scene.ts';
import { createSigns } from './signs.ts';
import { turner } from './sphere.ts';
import { createSlider } from './slider.ts';
import { createStanding } from './standing.ts';
import { createStops } from './stops.ts';
import { createThreads } from './threads.ts';

export function startPlanet(root: HTMLElement, world: World) {
  const { islands } = world;
  const find = <T extends HTMLElement>(name: string) => root.querySelector<T>(name)!;
  const headline = document.querySelector<HTMLElement>('.front h1')!;
  const layer = find('.hands'), ball = find('.ball');
  const scene = new Scene();

  // ---- Everything made of dots ----
  const plots = islands.map((island) => plotsFor(island, isPhone(innerWidth)));
  const arriving = islands.map((island) => turner(facingIsland(island)));
  const ground = createGround(islands, innerWidth < 760 ? 1500 : 2300, (place, i) => isCovered(arriving[i](place), plots[i]));
  const signs = createSigns(layer, islands, headline);
  const standing = createStanding(layer, islands, plots);
  const threads = createThreads(world, standing);
  const cranes = islands.map((island) => (island.crane ? createCrane(island, colourOf(island.colour)) : null));
  const ring = createRing(document.querySelector<HTMLElement>('.ring')!, islands.map((i) => colourOf(i.colour)));
  const name = spellName(ring.wrap([...ground.dots, ...signs.dots, ...standing.dots, ...threads.dots, ...cranes.flatMap((c) => c?.dots ?? [])]), 'thev');
  const paint = createPainter(find<HTMLCanvasElement>('canvas'), name.dots);
  if (!paint) return; // no graphics: the page reads fine without the planet

  // ---- Everything that moves it ----
  const stops = createStops(islands);
  const camera = createCamera(islands, headline);
  const timeline = createSlider(islands, camera.lookAt);
  const hands = createHands(layer, {
    radius: () => scene.view.radius,
    onTurn: (across, down) => {
      camera.turn(across, down);
      wake();
    },
  });

  // ---- One frame ----
  let waiting = 0, last = performance.now();
  const draw = (now: number) => {
    waiting = 0;
    const seconds = (now - last) / 1000;
    last = now;
    scene.next(seconds);

    if (!hands.holding) {
      camera.drift(scene, hands.speed, signs.pointedAt || timeline.open);
      hands.speed *= 1 - scene.ease(3);
    }
    const position = stops.where(scene.moving);
    const arrived = camera.update(scene, position, hands.holding, timeline.share);
    const { id, island } = position.at;
    if (id !== 'front') timeline.close();
    ground.update(scene, island, timeline.moment);
    const ready = id === 'front' && name.share() > 0.9;
    signs.update(scene, !ready ? 'off' : timeline.open ? 'names' : 'signs', ground.grown);
    standing.update(scene, island, arrived, timeline);
    threads.update(scene, island);
    cranes.forEach((crane) => crane?.update(scene, island >= 0));
    ring.update(scene);

    const { x, y, radius } = scene.view;
    ball.style.transform = `translate(${x - 500}px, ${y - 500}px) scale(${radius / 500})`;
    ball.style.opacity = String(name.share());
    paint(scene, seconds);
    if (scene.moving && !document.hidden) wake();
  };
  const wake = () => {
    waiting ||= requestAnimationFrame(draw);
  };

  // While motion is paused, the planet only draws when something changes.
  for (const event of ['scroll', 'resize']) addEventListener(event, wake, { passive: true });
  for (const event of ['visibilitychange', 'motion', 'theme', 'planet:wake']) document.addEventListener(event, wake);
  document.fonts.ready.then(wake);
  document.documentElement.classList.add('has-planet');
  wake();
}
