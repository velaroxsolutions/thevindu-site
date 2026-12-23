// The places where scrolling pauses the planet: the front page, each island and the end.
import type { Island } from '../world/types.ts';
import { clamp, smooth } from './sphere.ts';

/** `island` is the island's number in the World, or -1 at the front page and the end. */
export type Stop = { id: string; element: HTMLElement; island: number };
export type Position = { from: Stop; to: Stop; along: number; at: Stop };

/** Every section with a data-stop is a stop, in the order they're on the page. */
export function createStops(islands: Island[]) {
  const stops: Stop[] = [...document.querySelectorAll<HTMLElement>('[data-stop]')].map((element) => ({
    id: element.dataset.stop!,
    element,
    island: islands.findIndex((i) => i.id === element.dataset.stop),
  }));
  let at = '';

  return {
    /** Between which two stops the page is, and how far along. */
    where(moving: boolean): Position {
      const tops = stops.map((s) => s.element.getBoundingClientRect().top);
      const i = Math.max(0, tops.findLastIndex((top) => top <= 2));
      const from = stops[i], to = stops[i + 1] ?? from;
      const scrolled = to === from ? 0 : clamp(-tops[i] / (tops[i + 1] - tops[i]));
      // It rests a moment at each stop before it flies on.
      const along = moving ? smooth((scrolled - 0.25) / 0.65) : Math.round(scrolled);
      const position = { from, to, along, at: along > 0.5 ? to : from };
      tell(position.at);
      return position;
    },
  };

  /** Lets the rest of the page know, so the menu can underline the right name. */
  function tell({ id, island }: Stop) {
    if (id === at) return;
    at = id;
    document.documentElement.dataset.at = id;
    document.documentElement.style.setProperty('--tint', islands[island]?.colour ?? 'transparent');
    document.dispatchEvent(new CustomEvent('planet:at', { detail: id }));
  }
}
