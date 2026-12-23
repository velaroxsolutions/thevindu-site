// Planet Thev. One planet stays on screen for the whole page. Scrolling flies it from land to land,
// and everything on a land is a flag with its own drawing (landmarks.ts). Lessons are trees, so they become a forest.
// A land shows six at full size. Older ones stand in front, small, and give their name when you point at them.
import { still } from './motion';
import { planet, project, type Land, type V3 } from './field';
import { draw, TREES } from './landmarks';
import type { Region, Item } from '../data/places';

const GA = Math.PI * (3 - Math.sqrt(5));
const unit = (lon: number, lat: number): V3 => [Math.cos(lat) * Math.cos(lon), -Math.sin(lat), Math.cos(lat) * Math.sin(lon)];
const dot = (a: V3, b: V3) => Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => x * x * (3 - 2 * x);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const wake = () => document.dispatchEvent(new Event('field:wake'));
const el = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;

const FRONT = 1000, CRANE = 2000, SIGN = 0.165; // ids of the island signs and the crane, and how big a sign is
const TILT = 0.86; // how far a land is stood up on the horizon

export function setup() {
  const layer = document.querySelector<HTMLElement>('#planet');
  if (!layer) return;
  const { lands: regions, threads } = JSON.parse(el('#planet-data').textContent!) as { lands: Region[]; threads: { says: string; pairs: [string, string][] } };
  const small = () => innerWidth < 900, F = innerWidth < 760 ? 1500 : 2300;
  const centres = regions.map((g) => unit(g.lon, g.lat));
  planet.colors = regions.map((g) => [1, 3, 5].map((i) => parseInt(g.color.slice(i, i + 2), 16)));

  // ---- plots: up to three in a row, two rows, laid out as seen when you arrive, so nothing stands in front of anything
  const back = (g: Region, x: number, y: number): V3 => {
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)), t = TILT - g.lat, w = Math.PI / 2 - g.lon, py = y * Math.cos(t) + z * Math.sin(t), pz = -y * Math.sin(t) + z * Math.cos(t);
    return [x * Math.cos(w) + pz * Math.sin(w), py, -x * Math.sin(w) + pz * Math.cos(w)];
  };
  const FULL = 6, EDGE = 7;
  const plots = regions.map((g) => {
    const n = Math.min(g.items.length, FULL), rows = n > 3 ? 2 : 1, cols = Math.max(Math.ceil(n / rows), 1), k = g.hollow ? 0.62 : 1, extra = g.items.length - n;
    return g.items.slice(0, FULL + EDGE * 2).map((_, i) => {
      if (i >= n) { const row = Math.floor((i - n) / EDGE), left = Math.min(EDGE, extra - row * EDGE); return { x: (((i - n) % EDGE) - (left - 1) / 2) * 0.135, y: (small() ? -0.3 : -0.34) + row * 0.13, s: 0.042, mini: true }; }
      const row = Math.floor(i / cols), left = row ? n - cols : cols, at = i - row * cols - (left - 1) / 2;
      return { x: at * (rows === 1 ? 0.4 : row ? 0.385 : 0.345) * k, y: rows === 1 ? -0.7 : row ? -0.53 : -0.86, s: (rows === 1 ? 0.125 : small() ? 0.09 : 0.1) * k, mini: false };
    });
  });

  // ---- the ground, cleared behind each landmark
  for (let i = 0; i < F; i++) {
    const y = 1 - (i / (F - 1)) * 2, r = Math.sqrt(1 - y * y), p: V3 = [Math.cos(GA * i) * r, y, Math.sin(GA * i) * r], lon = Math.atan2(p[2], p[0]), lat = Math.asin(-p[1]);
    let k = -1, best = 1;
    regions.forEach((g, n) => { const f = Math.acos(dot(p, centres[n])) / (g.r * (1 + 0.16 * Math.sin(3 * lon + g.seed) + 0.1 * Math.sin(5 * lat + 2 * g.seed))); if (f < best) { best = f; k = n; } });
    if (k >= 0) {
      const g = regions[k]; planet.yaw = Math.PI / 2 - g.lon; planet.tilt = TILT - g.lat; const q = project(p);
      if (!plots[k].some((t) => Math.abs(q[0] - t.x) < t.s * 1.3 && q[1] < t.y + 0.05 && q[1] > t.y - t.s * 2.3)) planet.land.push({ p, region: k, hollow: !!g.hollow, sea: false, up: false, f: best });
    } else if (i % 2 === 0) planet.land.push({ p, region: -1, hollow: false, sea: true, up: false });
  }
  // ---- what stands on it
  const jib: { d: Land; r: number }[] = [];
  const spots: { item: Item; region: number; p: V3; s: number; mini: boolean }[] = [];
  /** Plants a tree or raises a flag. id is what planet.alive uses to show, hide and grow it. */
  const raise = (g: Region, k: number, icon: string, p: V3, s: number, id: number, mini = false) => {
    const add = (a: number, h: number, more: Partial<Land> = {}) => planet.land.push({ p, region: k, hollow: false, sea: false, up: true, a: a * s, h: h * s, spot: id, ...more });
    if (TREES.includes(icon)) draw(icon, mini ? 1.7 : 1).forEach(([a, h]) => add(a, h, mini ? { size: 0.0075 } : {}));
    else {
      const wave = 0.07 * s, top = mini ? 2 : 2.4, low = mini ? 1 : 0.86, gap = mini ? 0.34 : 0.15;
      for (let h = 0; h <= top + 0.12; h += mini ? 0.2 : 0.085) add(-0.98, h, { size: mini ? 0.009 : 0.0115 });
      const nx = Math.round(2.05 / gap), ny = Math.round((top - low) / gap);
      for (let v = 0; v <= ny; v++) for (let u = 0; u <= nx; u++) {
        const edge = !u || !v || u === nx || v === ny; if (g.hollow && !edge) continue; // an idea is an empty flag
        add(-0.92 + (u / nx) * 2.05, low + (v / ny) * (top - low), g.hollow ? { wave, hollow: true, size: 0.17 * s } : { wave, size: gap * 1.9 * s });
      }
      if (!mini) draw(icon, 1.45).forEach(([a, h]) => add(0.1 + a * 0.68, 1.63 + (h - 0.95) * 0.66, { wave, white: !g.hollow, size: 0.105 * s }));
    }
  };
  regions.forEach((g, k) => {
    if (g.icon) raise(g, k, g.icon, centres[k], SIGN, FRONT + k); // the island's own sign, for the front page
    plots[k].forEach((t, i) => {
      const p = back(g, t.x, t.y); raise(g, k, g.items[i].icon, p, t.s, spots.length, t.mini);
      spots.push({ item: g.items[i], region: k, p, s: t.s, mini: t.mini });
    });
    if (g.crane) {
      const p = back(g, 0.172, -0.95), add = (a: number, h: number) => { const d: Land = { p, region: k, hollow: false, sea: false, up: true, a, h, spot: CRANE }; planet.land.push(d); return d; };
      for (let h = 0; h < 0.33; h += 0.0125) { add(0.008, h); add(-0.008, h); }
      for (let r = -0.08; r <= 0.25; r += 0.0115) jib.push({ d: add(r, 0.33), r });
      for (let h = 0.32; h > 0.25; h -= 0.0125) jib.push({ d: add(0.2, h), r: 0.2 });
    }
  });

  // ---- threads: an arc over the planet between two things that belong together
  const links = threads.pairs.map((t) => t.map((name) => spots.findIndex((s) => s.item.title === name))).filter(([a, b]) => a >= 0 && b >= 0);
  links.forEach(([a, b], arc) => {
    const p = spots[a].p, q = spots[b].p, w = Math.acos(dot(p, q)), n = Math.max(12, Math.round(w / 0.022));
    for (let i = 0; i <= n; i++) { const u = i / n, l = 1 + Math.sin(Math.PI * u) * (0.05 + w * 0.13), x = Math.sin((1 - u) * w) / Math.sin(w), y = Math.sin(u * w) / Math.sin(w); planet.land.push({ p: [0, 1, 2].map((k) => (p[k] * x + q[k] * y) * l) as V3, region: spots[u < 0.5 ? a : b].region, hollow: false, sea: false, up: false, arc, u }); }
    planet.arcs[arc] = 0;
  });
  const kin = (n: number) => links.filter((l) => l.includes(n)).map(([a, b]) => (a === n ? b : a));

  // ---- time: every date something went up, oldest first, then now
  const dates = [...new Set(spots.map((s) => s.item.since).filter((d): d is string => !!d && d < new Date().toISOString().slice(0, 7)))].sort(), when = el<HTMLInputElement>('#when'), said = el('.time output'), today = el('.time').dataset.now!;
  let at = dates.length, playing = 0, story = false; // story: the time slider is open, so every flag is out
  when.max = String(dates.length); when.value = when.max;
  const here = (n: number) => { const { since, until } = spots[n].item; return at === dates.length ? !until : !!since && since <= dates[at] && (!until || dates[at] < until); };
  spots.forEach((_, n) => (planet.alive[n] = here(n) ? 1 : 0)); regions.forEach((g, k) => (planet.grown[k] = g.past ? 0 : 1));

  // ---- names
  const names = regions.map((g, k) => { const a = document.createElement('a'); a.href = g.at; a.className = 'land-name'; a.style.setProperty('--c', g.color); a.textContent = g.name; a.draggable = false; layer.append(a); return { a, k, w: 0, p: unit(g.lon, g.lat - g.r * (g.past ? 1.05 : 0.62)) }; });
  names.forEach(({ a, k }) => { a.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch' && !story) { planet.hot = FRONT + k; wake(); } }); a.addEventListener('pointerleave', () => { if (planet.hot >= FRONT) planet.hot = -1; }); });
  const tips = spots.map((s) => { const a = document.createElement('a'); a.href = s.item.page; a.className = s.mini ? 'spot mini' : 'spot'; a.textContent = s.item.title; a.tabIndex = -1; a.draggable = false; layer.append(a); return { a, w: 0 }; });
  // Point at a landmark and its row lights up. Point at a row and its landmark does.
  const rows = [...document.querySelectorAll<HTMLElement>('.side li')], rowOf = spots.map((s) => rows.find((r) => { const t = r.querySelector('b')?.textContent; return t === s.item.title || t === s.item.line; }));
  // Each side screen says what the lit flag connects to, and takes you there.
  const notes = new Map(regions.map((g, k) => { const side = document.querySelector(`#${g.id}.land .side`); if (!side || !spots.some((s, n) => s.region === k && kin(n).length)) return [k, null] as const; const p = document.createElement('p'); p.className = 'thread'; p.style.setProperty('--c', g.color); side.append(p); return [k, p] as const; }));
  let shown = -1, pending = -1, held = 0; // held: a flag you flew to stays lit while the page settles
  const show = (n: number) => {
    shown = n; if (n < 0) return; const p = notes.get(spots[n].region); if (!p) return; const to = kin(n); p.style.visibility = to.length ? '' : 'hidden'; if (!to.length) return;
    p.replaceChildren(Object.assign(document.createElement('b'), { textContent: spots[n].item.title }), ` ${threads.says} `, ...to.map((m) => { const a = document.createElement('a'); a.href = regions[spots[m].region].at; a.textContent = spots[m].item.title; a.style.setProperty('--c', regions[spots[m].region].color); a.addEventListener('click', (e) => { e.preventDefault(); go(m); }); return a; }));
  };
  /** Fly to something's island and light it up on arrival. */
  const go = (n: number) => { const s = stops.find((x) => x.k === spots[n].region); if (!s) { location.href = spots[n].item.page; return; } if (focus === s.k) return heat(n); pending = n; heat(-1); s.n.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' }); };
  const heat = (n: number) => { planet.hot = n; if (n >= 0) show(n); rows.forEach((r) => r.classList.toggle('hot', n >= 0 && rowOf[n] === r)); tips.forEach((l, i) => l.a.classList.toggle('hot', i === n)); wake(); };
  spots.forEach((_, n) => [tips[n].a, rowOf[n]].forEach((e) => { e?.addEventListener('pointerenter', (v) => { if (v.pointerType !== 'touch') heat(n); }); e?.addEventListener('pointerleave', () => { if (performance.now() > held) heat(-1); }); e?.addEventListener('focusin', () => heat(n)); e?.addEventListener('focusout', () => heat(-1)); }));
  tips.forEach((l, n) => l.a.addEventListener('click', (e) => { if (focus === -1 && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(n); } }));
  let W = 0, H = 0, clear = { x: 0, y: 0 };
  type View = { x: number; y: number; R: number; yaw: number; tilt: number };
  const stops = [...document.querySelectorAll<HTMLElement>('[data-stop]')].map((n) => ({ n, top: 0, k: n.dataset.stop === 'end' ? -2 : regions.findIndex((g) => g.id === n.dataset.stop), left: n.classList.contains('left') }));
  const measure = () => {
    W = document.documentElement.clientWidth; H = innerHeight;
    stops.forEach((s) => (s.top = s.n.getBoundingClientRect().top + scrollY));
    const h = el('.front h1'), hb = h.getBoundingClientRect(), hr = document.createRange(); hr.selectNodeContents(h); clear = { x: hr.getBoundingClientRect().right + 10, y: hb.top + scrollY - 30 - stops[0].top };
    [...names, ...tips].forEach((l) => (l.w = l.a.offsetWidth)); wake();
  };
  measure(); addEventListener('resize', measure); document.fonts?.ready.then(measure); new ResizeObserver(measure).observe(document.body);

  let spin = 1.75, lean = 0.3; // the front page's own angle
  let aim: number | null = null, nod = 0.3, big = 1; // where the time slider turns the planet, and how much of it exists
  const view = (s: (typeof stops)[number]): View => {
    if (s.k === -2) return { x: W * 0.5, y: H * 0.45, R: 1, yaw: Math.PI / 2 - regions[regions.length - 1].lon, tilt: 0.3 }; // it shrinks away as its points become the ring
    if (s.k < 0) {
      // On phones the planet takes exactly the room between the menu and the headline.
      if (small()) { const top = 128, end = clear.y + 22, r = Math.max(70, Math.min(W * 0.4, (end - top) / 2.08)); return { x: W * 0.5, y: Math.max(end - r - Math.max(0, (end - top - 2.08 * r) / 2), top + r), R: r * big, yaw: Math.PI / 2 - spin, tilt: lean }; }
      return { x: W * 0.55, y: H * 0.53, R: Math.min(H * 0.37, W * 0.3) * big, yaw: Math.PI / 2 - spin, tilt: lean };
    }
    const g = regions[s.k], yaw = Math.PI / 2 - g.lon, tilt = TILT - g.lat; // stand the land up on the horizon
    if (small()) { const R = Math.min(W * 0.8, H * 0.37); return { x: W * 0.5, y: H * 0.355 + R * 0.76, R, yaw, tilt }; }
    const R = Math.min(H * 0.68, W * 0.44); return { x: W * (s.left ? 0.73 : 0.27), y: H * 0.6 + R * 0.76, R, yaw, tilt };
  };

  const ball = el('.ball');
  let cur: View | null = null, last = performance.now(), drag: { x: number; y: number; id: number; touch: boolean } | null = null, dragged = false, off = { yaw: 0, tilt: 0 }, vel = 0, moved = 0, focus = -3;
  planet.onFrame = () => {
    const t = performance.now(), dt = Math.min(0.05, (t - last) / 1000), ease = (k: number) => (still.matches ? 1 : 1 - Math.exp(-dt * k)); last = t;
    // Where the page is, and so where the planet should be.
    let i = 0; while (i < stops.length - 1 && scrollY >= stops[i + 1].top - 2) i++;
    const a = view(stops[i]), next = stops[i + 1], f = next ? clamp((scrollY - stops[i].top) / (next.top - stops[i].top)) : 0, k = still.matches ? (f > 0.5 ? 1 : 0) : smooth(clamp((f - 0.25) / 0.65)), b = next ? view(next) : a;
    const now = k > 0.5 ? stops[i + 1].k : stops[i].k, front = now === -1;
    if (front && aim !== null && !drag) { spin += wrap(aim - spin) * ease(3.2); lean += (nod - lean) * ease(3.2); }
    else if (front && !drag && !still.matches && at === dates.length && !layer.matches(':has(a:hover)')) spin -= dt * 0.13;
    if (Math.abs(vel) > 0.02 && !drag) { if (front) spin += vel * dt; vel *= 1 - ease(3); }
    if (!drag && !front) { off.yaw *= 1 - ease(2.2); off.tilt *= 1 - ease(2.2); }
    const want: View = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, R: a.R + (b.R - a.R) * k, yaw: a.yaw + wrap(b.yaw - a.yaw) * k + off.yaw, tilt: a.tilt + (b.tilt - a.tilt) * k + off.tilt };
    if (!cur) cur = want;
    const e = ease(drag ? 30 : 9);
    cur = { x: cur.x + (want.x - cur.x) * e, y: cur.y + (want.y - cur.y) * e, R: cur.R + (want.R - cur.R) * e, yaw: cur.yaw + wrap(want.yaw - cur.yaw) * e, tilt: cur.tilt + (want.tilt - cur.tilt) * e };
    planet.yaw = cur.yaw; planet.tilt = cur.tilt; planet.view = cur;
    ball.style.transform = `translate(${cur.x - 500}px,${cur.y - 500}px) scale(${cur.R / 500})`;
    if (now !== focus) { focus = now; planet.region = now; document.documentElement.style.setProperty('--tint', now < 0 ? 'transparent' : regions[now].color); document.documentElement.classList.toggle('away', now !== -1); document.documentElement.classList.toggle('at-end', now === -2); document.documentElement.classList.toggle('at-front', now === -1);
      document.querySelectorAll<HTMLAnchorElement>('.top nav a').forEach((l) => { if (now >= 0 && l.hash === regions[now].at) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
      if (now !== -1) shut();
      if (pending < 0 || spots[pending].region !== now) { planet.hot = -1; show(now < 0 ? -1 : spots.reduce((best, s, n) => (s.region === now && kin(n).length > (best < 0 ? 0 : kin(best).length) ? n : best), -1)); }
    }
    if (pending >= 0 && spots[pending].region === now && Math.abs(wrap(want.yaw - cur.yaw)) < 0.2) { heat(pending); pending = -1; held = performance.now() + 1500; }

    // The front page shows one sign per island. Its flags come out when you arrive, or when the time slider is open.
    const calm = front && !story, grow = (id: number, on: boolean) => { const v = planet.alive[id] ?? 0; planet.alive[id] = v + ((on ? 1 : 0) - v) * ease(7); };
    spots.forEach((_, n) => grow(n, !calm && here(n))); regions.forEach((_, k) => grow(FRONT + k, calm)); grow(CRANE, now >= 0);
    regions.forEach((_, k) => { const mine = spots.map((s, n) => (s.region === k ? n : -1)).filter((n) => n >= 0), up = mine.filter(here).length; planet.grown[k] += ((up && !(calm && regions[k].hollow) ? 0.45 + 0.55 * (up / mine.length) : 0) - planet.grown[k]) * ease(5); });
    big += ((dates.length ? 0.72 + 0.28 * (at / dates.length) : 1) - big) * ease(5);
    links.forEach(([a, b], i) => { const lit = planet.hot >= 0 && planet.hot < FRONT ? planet.hot : shown, to = now >= 0 && (a === lit || b === lit) ? 1 : 0; planet.arcs[i] += (to - planet.arcs[i]) * ease(8); });

    if (!still.matches) { const c = Math.cos(t * 0.00035); for (const j of jib) j.d.a = c * j.r; }

    const seen: { x: number; y: number; w: number }[] = [];
    const put = (n: HTMLElement, w: number, p: V3 | null, s: number, mini: boolean) => {
      const x = p ? cur!.x + p[0] * cur!.R - w / 2 : 0, y = p ? cur!.y + p[1] * cur!.R + 7 : 0, show = !!p && x > 2 && x + w < W - 2 && y > 74 && y < H - 30 && !(p && !mini && seen.some((o) => Math.abs(o.y - y) < 20 && x < o.x + o.w && o.x < x + w));
      n.classList.toggle('on', show); if (!show) return;
      if (!mini) seen.push({ x, y, w }); n.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; n.style.setProperty('--s', `${(s * cur!.R * 2.4).toFixed(0)}px`);
    };
    const ready = planet.form > 0.9;
    names.map((n) => ({ n, q: project(calm ? centres[n.k] : n.p) })).sort((x, y) => y.q[2] - x.q[2]).forEach(({ n, q }) => {
      const x = clamp(cur!.x + q[0] * cur!.R - n.w / 2, 10, W - n.w - 10), y = cur!.y + q[1] * cur!.R + (calm ? 26 : 0);
      const show = ready && front && planet.grown[n.k] > 0.2 && q[2] > (calm ? 0.02 : 0.3) && !(x < clear.x && y > clear.y) && !seen.some((o) => Math.abs(o.y - y) < 40 && x < o.x + o.w + 8 && o.x < x + n.w + 8);
      n.a.classList.toggle('on', show); if (!show) return;
      seen.push({ x, y, w: n.w }); n.a.style.setProperty('--s', calm ? `${(SIGN * cur!.R * 2.5).toFixed(0)}px` : '0px'); n.a.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translateY(-50%)`;
    });
    const landed = Math.abs(wrap(want.yaw - cur.yaw)) < 0.12;
    tips.forEach((l, n) => {
      const q = project(spots[n].p); l.a.classList.toggle('quiet', front);
      put(l.a, l.w, front ? (story && q[2] > 0.15 && here(n) ? q : null) : focus >= 0 && spots[n].region === focus && landed ? q : null, spots[n].s, front || spots[n].mini);
    });
  };

  // ---- the time slider, and the button that plays it
  const set = (n: number) => {
    at = n; when.value = String(n); const now = n === dates.length, d = now ? null : new Date(`${dates[n]}-15`), fresh = spots.filter((s) => s.item.since === dates[n] && !s.item.quiet);
    said.textContent = now ? today : `${dates[n].length === 4 ? dates[n] : d!.toLocaleDateString('en-CA', { month: 'short', year: 'numeric' })}: ${fresh.map((s) => s.item.title).join(', ')}`;
    when.setAttribute('aria-valuetext', said.textContent); const g = now ? null : regions[fresh[0].region]; if (at !== dates.length || g) nod = g?.past ? 0.42 - g.lat : 0.3; if (now) { if (lean < 0) lean = 0.3; aim = null; } else aim = g!.lon; wake();
  };
  const stop = () => { clearTimeout(playing); playing = 0; };
  when.addEventListener('input', () => { stop(); set(+when.value); });
  const shut = () => { stop(); story = false; document.documentElement.classList.remove('story'); if (at !== dates.length) set(dates.length); wake(); };
  el('#grow').addEventListener('click', () => {
    story = true; document.documentElement.classList.add('story'); when.focus({ preventScroll: true }); let n = 0;
    const step = () => { if (n > dates.length) return shut(); set(n); playing = window.setTimeout(step, n++ === dates.length ? 3000 : 1500); }; step();
  });
  el('#shut').addEventListener('click', () => { shut(); el('#grow').focus({ preventScroll: true }); });

  // ---- hands on
  layer.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, id: e.pointerId, touch: e.pointerType === 'touch' }; dragged = false; vel = 0; });
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) < 4 && !dragged) return;
    const R = cur?.R ?? 300, n = performance.now(), s = dx / R; dragged = true; aim = null; layer.classList.add('drag');
    vel = clamp(vel * 0.5 + (s / Math.max(0.008, (n - moved) / 1000)) * 0.5, -4, 4); moved = n;
    if (focus === -1) { spin += s; if (!drag.touch) lean = clamp(lean - dy / R, -0.9, 1); } else { off.yaw = clamp(off.yaw - s, -0.9, 0.9); if (!drag.touch) off.tilt = clamp(off.tilt - dy / R, -0.4, 0.4); }
    drag.x = e.clientX; drag.y = e.clientY; wake();
  });
  const up = () => { if (performance.now() - moved > 90) vel = 0; drag = null; layer.classList.remove('drag'); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  layer.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true);

  // ---- search: names, lines and tags
  const q = el<HTMLInputElement>('#q'), form = q.closest('form')!, out = el('#found'), chips = el('#chips'), plain = (s: string) => s.trim().toLowerCase().replace(/^#/, '').replace(/s$/, '');
  const search = () => {
    const s = plain(q.value); out.textContent = ''; chips.hidden = !!s; if (!s) return;
    const hits = spots.filter((x) => !x.item.until).map((x) => ({ x, n: x.item.tags.some((t) => plain(t) === s) ? 3 : x.item.title.toLowerCase().includes(s) ? 2 : s.length > 2 && `${x.item.line} ${regions[x.region].name}`.toLowerCase().includes(s) ? 1 : 0 })).filter((h) => h.n), strong = hits.some((h) => h.n === 3), list = hits.filter((h) => !strong || h.n > 1).sort((a, b) => b.n - a.n);
    const head = document.createElement('p'); head.textContent = list.length ? `${list.length} ${list.length === 1 ? 'thing' : 'things'}` : 'Nothing by that name yet.'; out.append(head);
    list.forEach(({ x }) => { const l = document.createElement('a'), b = document.createElement('b'), n = document.createElement('span'); l.href = x.item.page; b.textContent = x.item.title; n.textContent = x.item.line; l.append(b, n); out.append(l); });
  };
  const look = el<HTMLButtonElement>('#look'), find = (on: boolean) => { form.classList.toggle('on', on); look.setAttribute('aria-expanded', String(on)); if (on) q.focus({ preventScroll: true }); else { q.value = ''; search(); } };
  look.addEventListener('click', () => find(!form.classList.contains('on'))); q.addEventListener('input', search);
  document.addEventListener('pointerdown', (e) => { if (!form.contains(e.target as Node) && !look.contains(e.target as Node) && form.classList.contains('on')) find(false); });
  form.addEventListener('focusout', (e) => { const to = e.relatedTarget as Node | null; if (to && !form.contains(to) && to !== look) find(false); });
  chips.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { q.value = b.textContent!; search(); q.focus(); }));
  form.addEventListener('submit', (e) => { e.preventDefault(); out.querySelector('a')?.click(); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (form.classList.contains('on')) { find(false); look.focus(); } else if (story) shut(); }
    if (e.key === '/' && !(e.target as Element).closest('input, textarea, [contenteditable]')) { e.preventDefault(); find(true); }
  });

  // ---- once per visit the points spell the name, then become the planet
  let been = true; try { been = !!sessionStorage.getItem('thev-seen'); sessionStorage.setItem('thev-seen', '1'); } catch { /* storage off */ }
  if (been || still.matches || scrollY > 100) return;
  planet.form = 0; ball.style.opacity = '0';
  document.fonts.load('900 100px Unbounded', 'thev').then(() => {
    const c = document.createElement('canvas'), w = (c.width = 360), h = (c.height = 130), x = c.getContext('2d', { willReadFrequently: true })!;
    x.font = '900 104px Unbounded'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('thev', w / 2, h / 2, w - 10);
    const d = x.getImageData(0, 0, w, h).data, dots: [number, number][] = [];
    for (let v = 0; v < h; v += 4) for (let u = 0; u < w; u += 4) if (d[(v * w + u) * 4 + 3] > 120) dots.push([(u - w / 2) / w, (v - h / 2) / w]);
    planet.word = dots.sort(() => Math.random() - 0.5);
    const s0 = performance.now(), step = (n: number) => { planet.form = clamp((n - s0 - 300) / 1000); ball.style.opacity = String(planet.form); if (planet.form < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }, () => { planet.form = 1; ball.style.opacity = '1'; });
}
