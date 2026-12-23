// Coming back to the front page puts you exactly where you left it.
const SPOT = 'return-spot';

type Spot = { stop: string; past: number };

const stops = () => [...document.querySelectorAll<HTMLElement>('[data-stop]')];
const topOf = (element: HTMLElement) => element.getBoundingClientRect().top + scrollY;

export function rememberSpot() {
  const spot = take();
  const { type } = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
  // A link like /#projects says where to go, so it wins, unless this is the back button.
  if (spot && (!location.hash || type === 'back_forward')) goTo(spot);

  // The spot is saved when a link leads off the front page.
  addEventListener('click', (event) => {
    const link = (event.target as Element).closest?.<HTMLAnchorElement>('a[href]');
    if (!link || link.origin !== location.origin || link.pathname === location.pathname || scrollY === 0) return;
    const stop = stops().findLast((s) => topOf(s) <= scrollY + 2);
    if (stop) save({ stop: stop.dataset.stop!, past: Math.round(scrollY - topOf(stop)) });
  }, true);

  // Some browsers bring back the whole page as it was. Then the spot isn't needed anymore.
  addEventListener('pageshow', ({ persisted }) => persisted && take());
}

/** Scrolls there, and stays there while pictures and fonts are still loading. */
function goTo({ stop, past }: Spot) {
  const element = stops().find((s) => s.dataset.stop === stop);
  if (!element) return;
  history.scrollRestoration = 'manual';
  const go = () => scrollTo({ top: topOf(element) + past, behavior: 'instant' });
  const settling = new ResizeObserver(go);
  settling.observe(document.body);
  go();

  const done = () => settling.disconnect();
  setTimeout(done, 1500);
  for (const event of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
    addEventListener(event, done, { once: true, passive: true });
  }
}

function save(spot: Spot) {
  try { sessionStorage.setItem(SPOT, JSON.stringify(spot)); } catch { /* storage is off */ }
}

/** Reads the spot and forgets it, so it's only used once. */
function take(): Spot | null {
  try {
    const spot = JSON.parse(sessionStorage.getItem(SPOT) ?? 'null');
    sessionStorage.removeItem(SPOT);
    return spot;
  } catch {
    return null;
  }
}
