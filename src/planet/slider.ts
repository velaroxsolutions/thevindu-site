// Runs the timeline: playing it, dragging it and closing it.
import type { Island, Landmark } from '../world/types.ts';
import { wake } from './scene.ts';
import { caption, datesOf, existsAt, newAt, type Moment } from './timeline.ts';

/** How long each date stays, and how long Now stays before it closes by itself. In milliseconds. */
const EACH = 1500;
const LAST = 3000;

/** `onLook` is called with the island where something new went up. */
export function createSlider(islands: Island[], onLook: (island: Island | null) => void) {
  const find = <T extends HTMLElement>(name: string) => document.querySelector<T>(`.front ${name}`)!;
  const box = find('.timeline'), input = find<HTMLInputElement>('input'), said = find('output'), play = find('.grow');
  const dates = datesOf(islands, new Date().toISOString().slice(0, 7));
  const now = dates.length;

  let at = now, timer = 0;
  input.max = String(now);
  input.value = String(now);

  const slider = {
    open: false,
    /** How far along the planet's story it is, from 0 to 1. */
    get share() {
      return now ? at / now : 1;
    },
    get moment(): Moment {
      return dates[at] ?? null;
    },
    exists: (landmark: Landmark) => existsAt(landmark, slider.moment),
    close() {
      clearTimeout(timer);
      if (!slider.open) return;
      toggle(false);
      show(now);
    },
  };

  const show = (n: number) => {
    at = n;
    input.value = String(n);
    const { moment } = slider;
    said.textContent = moment ? caption(islands, moment) : box.dataset.now!;
    input.setAttribute('aria-valuetext', said.textContent);
    onLook(moment ? newAt(islands, moment)[0].island : null);
    wake();
  };
  const toggle = (open: boolean) => {
    slider.open = open;
    box.hidden = !open;
    document.documentElement.classList.toggle('timeline-open', open);
  };

  play.addEventListener('click', () => {
    toggle(true);
    input.focus({ preventScroll: true });
    const step = (n: number) => {
      show(n);
      timer = window.setTimeout(() => (n === now ? slider.close() : step(n + 1)), n === now ? LAST : EACH);
    };
    step(0);
  });
  // Touching the slider stops it from playing.
  input.addEventListener('input', () => {
    clearTimeout(timer);
    show(Number(input.value));
  });

  const closeAndGoBack = () => {
    slider.close();
    play.focus({ preventScroll: true });
  };
  find('.done').addEventListener('click', closeAndGoBack);
  addEventListener('keydown', ({ key }) => key === 'Escape' && slider.open && closeAndGoBack());
  return slider;
}
