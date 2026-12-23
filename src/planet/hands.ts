// Dragging the planet. It keeps spinning a little when you let go.
import { clamp } from './sphere.ts';

/** How far a hand has to move before it counts as a drag and not a click. */
const SLACK = 4;

export type Drag = {
  /** Called while dragging. The numbers are angles. On a touch screen, up and down scrolls the page instead. */
  onTurn: (across: number, down: number) => void;
  /** How big the planet is, so a dot stays under the finger. */
  radius: () => number;
};

export function createHands(layer: HTMLElement, { onTurn, radius }: Drag) {
  let last: { x: number; y: number; id: number; touch: boolean; time: number } | null = null;
  let dragged = false;
  const hands = { holding: false, speed: 0 };

  layer.addEventListener('pointerdown', (e) => {
    last = { x: e.clientX, y: e.clientY, id: e.pointerId, touch: e.pointerType === 'touch', time: performance.now() };
    dragged = false;
    hands.speed = 0;
  });

  addEventListener('pointermove', (e) => {
    if (!last || e.pointerId !== last.id) return;
    const dx = e.clientX - last.x, dy = e.clientY - last.y, now = performance.now();
    if (!dragged && Math.abs(dx) + Math.abs(dy) < SLACK) return;

    dragged = hands.holding = true;
    layer.classList.add('dragging');
    const across = dx / radius();
    hands.speed = clamp((hands.speed + across / Math.max(0.008, (now - last.time) / 1000)) / 2, -4, 4);
    onTurn(across, last.touch ? 0 : dy / radius());
    last = { ...last, x: e.clientX, y: e.clientY, time: now };
  });

  const letGo = () => {
    if (last && performance.now() - last.time > 90) hands.speed = 0; // it was held still first
    last = null;
    hands.holding = false;
    layer.classList.remove('dragging');
  };
  addEventListener('pointerup', letGo);
  addEventListener('pointercancel', letGo);

  // Letting go over a link after a drag is not a click on it.
  layer.addEventListener('click', (e) => {
    if (!dragged) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);

  return hands;
}
