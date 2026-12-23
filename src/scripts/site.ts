import { still } from './motion';
// Coming back to the planet puts you where you left it. The spot is saved when a link takes you off the homepage.
const SPOT = 'thev-spot';
if (document.querySelector('#planet')) {
  const nav = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type;
  const stops = [...document.querySelectorAll<HTMLElement>('main > section[id]')], top = (n: HTMLElement) => n.getBoundingClientRect().top + scrollY;
  try {
    const [id, d] = JSON.parse(sessionStorage.getItem(SPOT) ?? '[]') as [string?, number?], at = id && document.getElementById(id); sessionStorage.removeItem(SPOT);
    if (at && (!location.hash || nav === 'back_forward')) {
      history.scrollRestoration = 'manual'; let hold = true; const go = () => { if (hold) scrollTo({ top: top(at) + d!, behavior: 'instant' }); };
      go(); const settle = new ResizeObserver(go); settle.observe(document.body); // the page shifts a little while it loads
      const end = () => { hold = false; settle.disconnect(); }; setTimeout(end, 1500); ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, end, { once: true, passive: true }));
    }
  } catch { /* storage off */ }
  addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null, at = stops.filter((n) => top(n) <= scrollY + 100).pop();
    if (at && scrollY > 0 && a && a.origin === location.origin && a.pathname !== location.pathname) try { sessionStorage.setItem(SPOT, JSON.stringify([at.id, Math.round(scrollY - top(at))])); } catch { /* storage off */ }
  }, true);
  addEventListener('pageshow', (e) => { if (e.persisted) try { sessionStorage.removeItem(SPOT); } catch { /* storage off */ } });
}
const fadeTo = (f: () => void) => { const t = (document as any).startViewTransition(f); t.ready.catch(() => {}); t.finished.catch(() => {}); };
// Email links, the Skip to the point card, and the field.
const data = document.querySelector<HTMLElement>('#e-data');
if (data) {
  const mail = [...atob(data.dataset.e!)].reverse().join('');
  document.querySelectorAll<HTMLAnchorElement>('a[data-mail]').forEach((a) => { a.dataset.print = mail; a.href = `mailto:${mail}${a.dataset.mail ? `?subject=${encodeURIComponent(a.dataset.mail)}` : ''}`; });
}
const card = document.querySelector<HTMLDialogElement>('#point');
if (card) {
  const go = (f: () => void) => ('startViewTransition' in document && !still.matches ? fadeTo(f) : f());
  document.querySelectorAll<HTMLAnchorElement>('a[data-point]').forEach((a) => a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(() => card.showModal()); }));
  card.addEventListener('click', (e) => { if (e.target === card || (e.target as Element).closest('[data-close]')) go(() => card.close()); });
}
// Light and dark. Follows the device until someone chooses.
const root = document.documentElement, sw = document.querySelector<HTMLButtonElement>('#theme')!;
const paint = (t: string, fade = false) => { const go = () => { root.dataset.theme = t; sw.setAttribute('aria-pressed', String(t === 'dark')); document.querySelector('meta[name=theme-color]')!.setAttribute('content', t === 'dark' ? '#0C0D16' : '#F5F5F8'); document.dispatchEvent(new Event('theme')); document.dispatchEvent(new Event('field:wake')); }; if (fade && 'startViewTransition' in document && !still.matches) fadeTo(go); else go(); };
paint(root.dataset.theme!);
sw.addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', t); } catch { /* storage off */ } paint(t, true); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => { try { if (localStorage.getItem('theme')) return; } catch { /* storage off */ } paint(e.matches ? 'dark' : 'light'); });
// Motion on or off. On until someone pauses it.
const mv = [...document.querySelectorAll<HTMLButtonElement>('.motion')];
const move = (on: boolean) => { root.dataset.motion = on ? 'on' : 'off'; mv.forEach((b) => b.setAttribute('aria-pressed', String(on))); document.dispatchEvent(new Event('motion')); document.dispatchEvent(new Event('field:wake')); };
mv.forEach((b) => b.setAttribute('aria-pressed', String(!still.matches)));
const choose = () => { const on = still.matches; try { localStorage.setItem('motion', on ? 'on' : 'off'); } catch { /* storage off */ } move(on); };
mv.forEach((b) => b.addEventListener('click', choose));
// Each project drawing plays its own short animation on hover, or on tap.
const play = (g: Element) => { if (g.closest('.broke') || g.classList.contains('play')) return; g.classList.add('play'); setTimeout(() => g.classList.remove('play'), 2700); };
document.querySelectorAll('.glyph').forEach((g) => (g.closest('.card') ?? g).addEventListener('pointerenter', () => play(g)));
if (document.querySelector('.numbers, .flip')) import('./play');
const canvas = document.querySelector<HTMLCanvasElement>('#field');
if (canvas && document.querySelector('[data-shape]')) {
  const f = await import('./field');
  if (document.querySelector('#planet')) (await import('./world')).setup();
  f.start(canvas);
  document.querySelectorAll<HTMLElement>('.ring .btn').forEach((b) => {
    let goal = 0, on = false; const step = () => { f.ring.close += (goal - f.ring.close) * 0.16; document.dispatchEvent(new Event('field:wake')); if (Math.abs(goal - f.ring.close) > 0.005) requestAnimationFrame(step); else { f.ring.close = goal; on = false; } };
    const to = (n: number) => { goal = n; if (!on) { on = true; step(); } };
    b.addEventListener('pointerenter', () => to(1)); b.addEventListener('focus', () => to(1)); b.addEventListener('pointerleave', () => to(0)); b.addEventListener('blur', () => to(0));
  });
}
// Lessons and research: pick a topic.
document.querySelectorAll<HTMLElement>('.topics').forEach((t) => {
  const list = [...document.querySelectorAll<HTMLElement>('.posts > li')], bs = [...t.querySelectorAll<HTMLButtonElement>('button')];
  const pick = (tag: string) => { bs.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.tag ?? '') === tag))); list.forEach((l) => (l.hidden = !!tag && !l.dataset.tags!.split('|').includes(tag))); };
  bs.forEach((b) => b.addEventListener('click', () => { pick(b.dataset.tag ?? ''); history.replaceState(null, '', b.dataset.tag ? `#${b.dataset.tag.replace(/\s+/g, '-')}` : location.pathname); }));
  const start = bs.find((b) => b.dataset.tag && b.dataset.tag.replace(/\s+/g, '-') === decodeURIComponent(location.hash.slice(1))); if (start) pick(start.dataset.tag!);
});
export {};
