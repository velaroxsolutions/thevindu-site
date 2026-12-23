// Starts the planet, and draws a new picture for every frame.
import type { World } from '../world/types.ts';
import { createCamera } from './camera.ts';
import { createGround } from './ground.ts';
import { createHands } from './hands.ts';
import { spellName } from './name.ts';
import { createPainter } from './paint.ts';
import { createRing } from './ring.ts';
import { colourOf, Scene } from './scene.ts';
import { createSigns } from './signs.ts';
import { createStops } from './stops.ts';

export function startPlanet(root: HTMLElement, { islands }: World) {
  const find = <T extends HTMLElement>(name: string) => root.querySelector<T>(name)!;
  const headline = document.querySelector<HTMLElement>('.front h1')!;
  const layer = find('.hands'), ball = find('.ball');
  const scene = new Scene();

  // ---- Everything made of dots ----
  const ground = createGround(islands, innerWidth < 760 ? 1500 : 2300);
  const signs = createSigns(layer, islands, headline);
  const ring = createRing(document.querySelector<HTMLElement>('.ring')!, islands.map((i) => colourOf(i.colour)));
  const name = spellName(ring.wrap([...ground.dots, ...signs.dots]), 'thev');
  const paint = createPainter(find<HTMLCanvasElement>('canvas'), name.dots);
  if (!paint) return; // no graphics: the page reads fine without the planet

  // ---- Everything that moves it ----
  const stops = createStops(islands);
  const camera = createCamera(islands, headline);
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
      camera.drift(scene, hands.speed, signs.pointedAt);
      hands.speed *= 1 - scene.ease(3);
    }
    const position = stops.where(scene.moving);
    camera.update(scene, position, hands.holding);
    ground.focus(position.at.island);
    signs.update(scene, position.at.id === 'front' && name.share() > 0.9);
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
