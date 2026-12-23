// The games on the homepage: what broke, mate in one, and the number tiles.
import { still } from './motion';
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const pretty = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-CA', { timeZone: 'UTC', month: 'long', day: 'numeric' });

// ---- What worked, what broke
const projects = $('section#projects');
if (projects) {
  projects.classList.add('switch');
  const bs = $$<HTMLButtonElement>('.flip button', projects);
  bs.forEach((b) => b.addEventListener('click', () => { bs.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); projects.classList.toggle('broke', b.dataset.show === 'broke'); }));
}

// ---- Mate in one
const board = $('#board');
if (board) {
  const all = JSON.parse(board.dataset.puzzles!) as { board: string; moves: Record<string, string[]>; mate: string }[];
  const say = $('#chess-say')!, next = $<HTMLButtonElement>('#chess-next')!, names: Record<string, string> = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' }, G: Record<string, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  let n = 0, from = '', solved = false, pieces: Record<string, string> = {};
  const read = (f: string) => { const o: Record<string, string> = {}; f.split('/').forEach((row, r) => { let c = 0; for (const x of row) { if (+x) c += +x; else { o['abcdefgh'[c] + (8 - r)] = x; c++; } } }); return o; };
  const draw = (keep = '') => {
    board.replaceChildren();
    for (let r = 8; r >= 1; r--) for (let c = 0; c < 8; c++) {
      const sq = 'abcdefgh'[c] + r, p = pieces[sq], b = document.createElement('button'), mine = !!all[n].moves[sq], can = !!from && all[n].moves[from].includes(sq);
      b.type = 'button'; b.dataset.sq = sq; b.className = `${(r + c) % 2 ? '' : 'dark'} ${sq === from ? 'from' : ''} ${can ? 'can' : ''} ${p ? (p === p.toUpperCase() ? 'white' : 'black') : ''}`;
      b.textContent = p ? G[p.toLowerCase()] + '\uFE0E' : ''; b.tabIndex = !solved && (mine || can) ? 0 : -1;
      b.setAttribute('aria-label', `${sq}${p ? `, ${p === p.toUpperCase() ? 'white' : 'black'} ${names[p.toLowerCase()]}` : ''}${can ? ', move here' : ''}`);
      board.append(b);
    }
    if (keep) $(`[data-sq=${keep}]`, board)?.focus({ preventScroll: true });
  };
  const load = () => { pieces = read(all[n].board); from = ''; solved = false; next.hidden = true; say.textContent = 'White to move. Checkmate in one.'; draw(); };
  board.addEventListener('click', (e) => {
    const sq = (e.target as HTMLElement).closest('button')?.dataset.sq; if (!sq || solved) return;
    const moves = all[n].moves;
    if (from && moves[from].includes(sq)) {
      if (from + sq === all[n].mate) { pieces[sq] = pieces[from]; delete pieces[from]; from = ''; solved = true; say.textContent = 'Checkmate. Nice.'; next.hidden = false; board.classList.add('won'); setTimeout(() => board.classList.remove('won'), 1200); draw(); next.focus({ preventScroll: true }); }
      else { from = ''; say.textContent = 'Legal, but the king gets away. Try again.'; draw(sq); }
    } else if (moves[sq]) { from = sq === from ? '' : sq; draw(sq); } else { from = ''; draw(); }
  });
  next.addEventListener('click', () => { n = (n + 1) % all.length; load(); });
  load();
}

// ---- A dot for every day of French
const sun = $<HTMLCanvasElement>('#sun');
if (sun) {
  const N = +sun.dataset.days!, x = sun.getContext('2d')!; let W = 0, mx = -1, my = -1, t0 = 0, raf = 0;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = sun.clientWidth; sun.width = sun.height = W * d; x.setTransform(d, 0, 0, d, 0, 0); };
  const draw = (t: number) => {
    raf = 0; const css = getComputedStyle(document.documentElement), ink = css.getPropertyValue('--ink'), hot = css.getPropertyValue('--iris'), k = still.matches ? 1 : Math.min(1, (t - t0) / 700), show = N * (1 - (1 - k) ** 2);
    x.clearRect(0, 0, W, W);
    for (let i = 0; i < show; i++) {
      const r = Math.sqrt((i + 0.5) / N) * (W / 2 - 5), a = i * 2.39996 + (still.matches ? 0 : t / 14000); let px = W / 2 + Math.cos(a) * r, py = W / 2 + Math.sin(a) * r, s = W / 118;
      if (mx >= 0) { const d = Math.hypot(px - mx, py - my); if (d < 44) s *= 1 + (1 - d / 44) * 1.3; }
      x.fillStyle = i >= N - 7 ? hot : ink; x.globalAlpha = 0.35 + 0.65 * (i / N); x.beginPath(); x.arc(px, py, s, 0, 7); x.fill();
    }
    if (on && !still.matches) raf = requestAnimationFrame(draw);
  };
  let on = false;
  size(); addEventListener('resize', () => { size(); draw(performance.now()); });
  sun.closest('.tile')!.addEventListener('pointermove', (e) => { const r = sun.getBoundingClientRect(); mx = (e as PointerEvent).clientX - r.left; my = (e as PointerEvent).clientY - r.top; });
  sun.closest('.tile')!.addEventListener('pointerleave', () => { mx = -1; });
  new IntersectionObserver((es) => es.forEach((e) => { on = e.isIntersecting; if (on) { t0 ||= performance.now(); if (!raf) raf = requestAnimationFrame(draw); } })).observe(sun);
  document.addEventListener('theme', () => draw(performance.now()));
}

// ---- Point at a day on GitHub
$$<SVGSVGElement>('.year').forEach((year) => {
  const note = $('#git-note')!, base = note.textContent!, dots = $$<SVGCircleElement>('circle', year), start = Date.parse(`${year.dataset.start}T00:00:00Z`);
  year.addEventListener('pointermove', (e) => { const i = dots.indexOf(e.target as SVGCircleElement); if (i < 0) return; const d = pretty(new Date(start + i * 864e5).toISOString().slice(0, 10)), c = dots[i].dataset.c; note.textContent = c ? `${c} ${c === '1' ? 'contribution' : 'contributions'} on ${d}` : dots[i].classList.contains('l0') ? `Nothing on ${d}` : `Building on ${d}`; });
  year.addEventListener('pointerleave', () => { note.textContent = base; });
});
export {};
