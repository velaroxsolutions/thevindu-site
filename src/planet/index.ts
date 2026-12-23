// Starts the planet, and draws a new picture for every frame.
import { createCamera } from './camera.ts';
import { createGround } from './ground.ts';
import { createHands } from './hands.ts';
import { createPainter } from './paint.ts';
import { Scene } from './scene.ts';

export function startPlanet(root: HTMLElement) {
  const find = <T extends HTMLElement>(name: string) => root.querySelector<T>(name)!;
  const scene = new Scene();
  const dots = createGround(innerWidth < 760 ? 1500 : 2300);
  const paint = createPainter(find<HTMLCanvasElement>('canvas'), dots);
  if (!paint) return; // no graphics: the page reads fine without the planet

  const ball = find('.ball');
  const camera = createCamera(document.querySelector<HTMLElement>('.front h1')!);
  const hands = createHands(find('.hands'), {
    radius: () => scene.view.radius,
    onTurn: (across, down) => {
      camera.turn(across, down);
      wake();
    },
  });

  let waiting = 0, last = performance.now();
  const draw = (now: number) => {
    waiting = 0;
    const seconds = (now - last) / 1000;
    last = now;
    scene.next(seconds);

    if (!hands.holding) {
      camera.spin(scene, hands.speed);
      hands.speed *= 1 - scene.ease(3);
    }
    camera.update(scene);

    const { x, y, radius } = scene.view;
    ball.style.transform = `translate(${x - 500}px, ${y - 500}px) scale(${radius / 500})`;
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
