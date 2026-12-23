// Once per visit, the dots spell "thev" first and then gather into the planet.
import { clamp, mix, smooth } from './sphere.ts';
import { wake, type Dot } from './scene.ts';

const SEEN = 'planet-seen';
const WAIT = 300;
const LASTS = 1000;

/** Wraps the planet's dots. `share` says how much of the planet is there: 0 is the name, 1 is the planet. */
export function spellName(dots: Dot[], word: string): { dots: Dot[]; share: () => number } {
  if (document.documentElement.dataset.motion === 'off' || scrollY > 100 || seenBefore()) return { dots, share: () => 1 };

  let share = 0;
  let letters: [x: number, y: number][] = [];
  document.fonts.load('900 100px Unbounded', word).then(
    () => {
      letters = lettersAsDots(word);
      const start = performance.now();
      const step = (now: number) => {
        const paused = document.documentElement.dataset.motion === 'off';
        share = paused ? 1 : clamp((now - start - WAIT) / LASTS);
        wake();
        if (share < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
    () => (share = 1),
  );

  const spelled = dots.map((dot): Dot => {
    const late = Math.random();
    const pick = Math.random();
    return (spot, scene) => {
      dot(spot, scene);
      if (share === 1) return;
      if (!letters.length) return void (spot.alpha = 0);
      const [x, y] = letters[Math.floor(pick * letters.length)];
      const { view } = scene, along = smooth(share * 1.6 - late * 0.6);
      spot.x = mix(view.x + x * view.radius * 2.5, spot.alpha ? spot.x : view.x, along);
      spot.y = mix(view.y + y * view.radius * 2.5, spot.alpha ? spot.y : view.y, along);
      spot.size = mix(3.4, spot.size, along);
      spot.shade = mix(1, spot.shade, along);
      spot.strength *= along;
      spot.hollow *= along;
      spot.alpha = mix(1, spot.alpha, along);
    };
  });
  return { dots: spelled, share: () => share };
}

function seenBefore() {
  try {
    const seen = sessionStorage.getItem(SEEN);
    sessionStorage.setItem(SEEN, 'yes');
    return Boolean(seen);
  } catch {
    return true; // storage is off, so it would play every time
  }
}

/** Writes the word on a hidden canvas and looks where the ink is. */
function lettersAsDots(word: string): [number, number][] {
  const canvas = document.createElement('canvas');
  const width = (canvas.width = 360), height = (canvas.height = 130);
  const pen = canvas.getContext('2d', { willReadFrequently: true })!;
  pen.font = '900 104px Unbounded';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.fillText(word, width / 2, height / 2, width - 10);
  const { data } = pen.getImageData(0, 0, width, height);
  const dots: [number, number][] = [];
  for (let y = 0; y < height; y += 4) {
    for (let x = 0; x < width; x += 4) {
      if (data[(y * width + x) * 4 + 3] > 120) dots.push([(x - width / 2) / width, (y - height / 2) / width]);
    }
  }
  return dots;
}
