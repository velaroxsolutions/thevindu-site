// At the end of the page, the planet's dots fly out and become a ring around the question.
import { clamp, mix, smooth } from './sphere.ts';
import { wake, type Colour, type Dot, type Scene } from './scene.ts';

const TURN = Math.PI * 2;
/** More dots than this would turn the ring into a solid line. */
const MOST = 2400;

export function createRing(element: HTMLElement, colours: Colour[]) {
  let share = 0, box = element.getBoundingClientRect();
  // The ring has one gap. It closes when someone reaches for the button.
  let gap = 1, reaching = false;
  for (const [event, on] of [['pointerenter', true], ['focusin', true], ['pointerleave', false], ['focusout', false]] as const) {
    element.querySelector('a')?.addEventListener(event, () => {
      reaching = on;
      wake();
    });
  }

  const wrap = (dots: Dot[]) =>
    dots.map((dot): Dot => {
      const place = Math.random(), late = Math.random(), band = 0.94 + (Math.random() - 0.5) * 0.13;
      const size = 2.6 + Math.random() * 1.8, shade = 0.3 + Math.random() * 0.4;
      const colour = Math.random() < 0.55 ? colours[Math.floor(Math.random() * colours.length)] : null;
      const spare = Math.random() > MOST / dots.length;

      return (spot, scene) => {
        dot(spot, scene);
        const along = smooth(share * 1.5 - late * 0.5);
        if (!along) return;
        const { view } = scene, open = 0.24 * gap, turn = open + place * (TURN - open * 2);
        const ringX = box.left + (box.width / 2) * (1 + Math.cos(turn) * band);
        const ringY = box.top + (box.height / 2) * (1 + Math.sin(turn) * band);
        spot.x = mix(spot.alpha ? spot.x : view.x, ringX, along);
        spot.y = mix(spot.alpha ? spot.y : view.y, ringY, along);
        spot.size = mix(spot.size, size, along);
        spot.shade = mix(spot.shade, shade, along);
        spot.hollow *= 1 - along;
        spot.alpha = mix(spot.alpha, spare ? 0 : 1, along);
        for (let c = 0; c < 3 && colour; c++) spot.tint[c] = mix(spot.tint[c], colour[c], along);
        spot.strength = mix(spot.strength, colour ? 0.9 : 0, along);
      };
    });

  return {
    wrap,
    update(scene: Scene) {
      box = element.getBoundingClientRect();
      const top = element.closest('section')!.getBoundingClientRect().top;
      const goal = clamp((scene.height * 0.72 - top) / (scene.height * 0.55));
      share = scene.moving ? goal : Math.round(goal);
      gap = mix(gap, reaching ? 0 : 1, scene.ease(9));
    },
  };
}
