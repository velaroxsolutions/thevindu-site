// One field of points that reshapes itself as you scroll. Raw WebGL, no library.
// Each [data-shape] element on the page is a slot: the shape is drawn where that element is,
// so it scrolls with the content, and the points fly from one slot to the next between beats.
import { still } from './motion';
const TAU = Math.PI * 2, GA = Math.PI * (3 - Math.sqrt(5));
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };

export type V3 = [number, number, number];
/** `up` points belong to a landmark: p is where it stands, a and h are across and up from there. They always face you. */
export type Land = { p: V3; region: number; hollow: boolean; sea: boolean; up: boolean; a?: number; h?: number; spot?: number; size?: number; white?: boolean; wave?: number; f?: number; arc?: number; u?: number };
/** What the planet script can change. */
export const planet = { yaw: 0, tilt: 0.3, form: 1, word: [] as [number, number][], land: [] as Land[], region: -1, hot: -1, colors: [] as number[][], view: { x: 0, y: 0, R: 1 }, alive: [] as number[], grown: [] as number[], arcs: [] as number[], onFrame: null as null | (() => void) };
export const ring = { close: 0 };

// Angles change once a frame, not once a point, so their sines are kept.
let ky = NaN, kt = NaN, cy_ = 1, sy_ = 0, ct_ = 1, st_ = 0;
export function project(p: V3): V3 {
  if (planet.yaw !== ky) { ky = planet.yaw; cy_ = Math.cos(ky); sy_ = Math.sin(ky); }
  if (planet.tilt !== kt) { kt = planet.tilt; ct_ = Math.cos(kt); st_ = Math.sin(kt); }
  const x = p[0] * cy_ - p[2] * sy_, z = p[0] * sy_ + p[2] * cy_;
  return [x, p[1] * ct_ - z * st_, p[1] * st_ + z * ct_];
}

// out: x, y (px in viewport), size (px), shade 0..1, hollow 0..1, alpha, violet
type Out = Float32Array;
type Slot = { el: HTMLElement; beat: HTMLElement; shape: string; r: DOMRect };
type Shape = (i: number, n: number, s: Slot, time: number, out: Out) => void;

const balls = new Map<number, V3[]>();
const unit = (i: number, n: number): V3 => {
  let b = balls.get(n);
  if (!b) { b = Array.from({ length: n }, (_, j) => { const y = 1 - (j / (n - 1)) * 2, r = Math.sqrt(1 - y * y); return [Math.cos(GA * j) * r, y, Math.sin(GA * j) * r] as V3; }); balls.set(n, b); }
  return b[i];
};
let ka = NaN, ca = 1, sa = 0;
const CT = Math.cos(0.3), ST = Math.sin(0.3);
const turn = (p: V3, a: number): V3 => {
  if (a !== ka) { ka = a; ca = Math.cos(a); sa = Math.sin(a); }
  const x = p[0] * ca - p[2] * sa, z = p[0] * sa + p[2] * ca;
  return [x, p[1] * CT - z * ST, p[1] * ST + z * CT];
};
const WHITE = [255, 255, 255], IRIS = [106, 77, 255], ORANGE = [255, 122, 61], BLUE = [47, 123, 255], TEAL = [15, 165, 136], PINK = [240, 70, 138];
const NOISE = Float32Array.from({ length: 8192 }, (_, i) => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); });
const noise = (i: number) => NOISE[i & 8191];
const set = (o: Out, x: number, y: number, s: number, shade: number, hollow: number, a: number, v = 0, c: number[] = IRIS) => { o[7] = c[0]; o[8] = c[1]; o[9] = c[2]; o[0] = x; o[1] = y; o[2] = s; o[3] = shade; o[4] = hollow; o[5] = a; o[6] = v; };

const FOLD = [0, 0, 0], fold = (c: number[], k: number) => { FOLD[0] = c[0] * k; FOLD[1] = c[1] * k; FOLD[2] = c[2] * k; return FOLD; };
const globe: Shape = (i, _n, _s, t, o) => {
  const { x: cx, y: cy, R } = planet.view, d = planet.land[i];
  if (!d) return set(o, cx, cy, 1, 0, 0, 0);
  const q = project(d.p), z = q[2], big = clamp(R / 340, 0.72, 1.7);
  if (d.arc !== undefined) { // a thread, with a bright spot travelling along it
    const on = planet.arcs[d.arc] ?? 0; if (on < 0.02 || (z < 0 && q[0] * q[0] + q[1] * q[1] < 1)) return set(o, cx + q[0] * R, cy + q[1] * R, 1, 0, 0, 0);
    const k = Math.abs(((t * 0.22 + d.arc * 0.37) % 1.3) - d.u!), glow = still.matches ? 0 : clamp(1 - k / 0.05);
    return set(o, cx + q[0] * R, cy + q[1] * R, (2.9 + glow * 3.6) * big, 0.7, 0, on * (0.7 + glow * 0.3), 1, planet.colors[d.region]);
  }
  if (d.up) {
    const life = planet.alive[d.spot!] ?? 0; if (life < 0.02) return set(o, cx + q[0] * R, cy + q[1] * R, 1, 0, 0, 0);
    let u = q[0] * 0.4, v = q[1] * 0.4 - 0.8; const l = Math.hypot(u, v); u /= l; v /= l;
    const w = d.wave ? Math.sin(t * 2.2 - d.a! * 34 + d.spot!) : 0, h = (d.h! + w * (d.wave ?? 0)) * life, a = d.a! * life, X = q[0] - v * a + u * h, Y = q[1] + u * a + v * h;
    if (z < 0 && X * X + Y * Y < 1) return set(o, cx + X * R, cy + Y * R, 2, 0, 0, 0);
    const hot = planet.hot === d.spot, near = (planet.region < 0 || planet.region === d.region) && (planet.hot < 0 || hot);
    return set(o, cx + X * R, cy + Y * R, d.size ? d.size * R * life * (near || d.white ? 1 : 0.42) : (d.hollow ? 3.2 : hot ? 3.3 : 2.75) * big, 0.62 + clamp(z) * 0.38, d.hollow && !hot ? 1 : 0, near ? 1 : 0.3, d.white || d.wave ? 1 : 0.62, d.white ? WHITE : d.wave && !d.hollow ? fold(planet.colors[d.region], 0.86 + w * 0.13) : planet.colors[d.region]);
  }
  const x = cx + q[0] * R, y = cy + q[1] * R;
  if (z < -0.02) return set(o, x, y, 2, 0, 0, 0);
  if (d.sea || d.f! > (planet.grown[d.region] ?? 1)) return set(o, x, y, 1.9 * big, 0.1, 0, 0.35 + z * 0.55);
  if (d.hollow) return set(o, x, y, 3.8 * big, 0.4, 1, 0.3 + z * 0.6);
  set(o, x, y, (2.6 + z * 1.1 + Math.sin(t * 1.5 + noise(i) * TAU) * 0.35) * big, 0.6, 0, (planet.region < 0 || planet.region === d.region ? 0.35 + z * 0.65 : 0.3), 0.96, planet.colors[d.region]);
};

let filledTo = 0;
const SHAPES: Record<string, Shape> = {
  planet(i, n, s, t, o) {
    globe(i, n, s, t, o);
    // On arrival the points spell the name, then gather into the planet.
    if (planet.form >= 1 || !planet.word.length) return;
    const w = planet.word[i % planet.word.length], k = smooth(planet.form * 1.6 - noise(i) * 0.6);
    const { x: vx, y: vy, R } = planet.view, x = vx + w[0] * R * 2.5, y = vy + w[1] * R * 2.5;
    o[0] = x + (o[0] - x) * k; o[1] = y + (o[1] - y) * k; o[2] = 3.4 + (o[2] - 3.4) * k; o[3] = 0.85 + (o[3] - 0.85) * k; o[4] *= k; o[6] = 1 + (o[6] - 1) * k; for (let c = 0; c < 3; c++) o[7 + c] = IRIS[c] + (o[7 + c] - IRIS[c]) * k; o[5] = 1 + (o[5] - 1) * k;
  },
  // Half hollow, half filled: what I used to think, what I think now.
  mind(i, n, { r }, t, o) {
    const R = Math.min(r.width, r.height) / 2, q = turn(unit(i, n), t * 0.12);
    const front = q[2] > -0.05;
    set(o, r.left + r.width / 2 + q[0] * R, r.top + r.height / 2 + q[1] * R, 4.4, 0.3 + q[2] * 0.6, q[0] < Math.sin(t * 0.35) * 0.18 ? 1 : 0, front ? 0.45 + q[2] * 0.55 : 0, q[0] < Math.sin(t * 0.35) * 0.18 ? 0 : 0.9, ORANGE);
  },
  // Work as ground that keeps building up.
  grid(i, n, { r }, t, o) {
    const cols = Math.max(16, Math.round(Math.sqrt(n * 4.2))), rows = Math.ceil(n / cols), c = i % cols, w = Math.floor(i / cols);
    const u = c / (cols - 1), v = w / (rows - 1);
    const h = Math.sin(u * 9 + t * 0.5) * 0.5 + Math.sin(u * 4 - v * 5 + t * 0.35) * 0.5;
    const persp = 0.55 + v * 0.45;
    set(o, r.left + r.width * (0.5 + (u - 0.5) * persp), r.top + r.height * (0.28 + v * 0.62 - h * 0.22 * persp), 2 + v * 2, 0.18 + v * 0.4 + h * 0.18, 0, 0.5 + v * 0.5, clamp(0.55 + h * 0.6), BLUE);
  },
  // A play button, for the video research. A pulse runs through it.
  screen(i, _n, { r }, t, o) {
    let u = (i * 0.7548777) % 1, v = (i * 0.5698403) % 1;
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const R = Math.min(r.width, r.height) * 0.86, x = r.left + r.width / 2 - R * 0.36 + u * R * 0.9, y = r.top + r.height / 2 - R / 2 + (v + u / 2) * R;
    const beat = Math.sin(u * 9 - t * 2.2);
    set(o, x, y + beat * 2.5, 3.4 + beat * 0.9, 0.55 + beat * 0.35, 0, i < 620 ? 1 : 0, clamp(0.6 + beat * 0.4), TEAL);
  },
  // Fills from the bottom as you read.
  fill(i, n, { r, beat }, t, o) {
    if (i === 0) { const b = beat.getBoundingClientRect(), vh = innerHeight; filledTo = clamp((vh * 0.62 - b.top) / Math.max(1, b.height - vh * 0.35)); }
    const done = filledTo;
    const R = Math.min(r.width, r.height) / 2, p = unit(i, n), q = turn(p, t * 0.15);
    const filled = (p[1] * -1 + 1) / 2 < done * 1.04 ? 0 : 1;
    set(o, r.left + r.width / 2 + q[0] * R, r.top + r.height / 2 + q[1] * R, 4.6, (filled ? 0.35 : 0.65) + q[2] * 0.3, filled, q[2] > -0.05 ? 0.5 + q[2] * 0.5 : 0, filled ? 0 : 0.92, PINK);
  },
  // A ring with one gap. It closes when someone reaches for the button.
  ring(i, n, { r }, t, o) {
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, gap = 0.24 * (1 - ring.close);
    if (i === 0) return set(o, cx + r.width / 2 * 0.94 * Math.cos(gap * 0.2) , cy, 13, 1, 0, 1, 1);
    const a = gap + (i / n) * (TAU - gap * 2), band = 0.94 + (noise(i) - 0.5) * 0.13;
    set(o, cx + Math.cos(a + 0.0 * t) * r.width / 2 * band, cy + Math.sin(a) * r.height / 2 * band, 2.6 + noise(i + 9) * 1.8, 0.3 + noise(i + 3) * 0.4, 0, n > 2400 && noise(i * 3 + 1) > 2400 / n ? 0 : 1, noise(i + 5) < 0.3 + ring.close * 0.5 ? 0.9 : 0, [IRIS, ORANGE, BLUE, TEAL, PINK][Math.floor(noise(i + 7) * 5)]);
  },
};

const VS = `attribute vec3 a;attribute vec4 c;attribute float h;uniform vec2 r;uniform float d;varying vec4 vc;varying float vh;
void main(){gl_Position=vec4(a.x/r.x*2.-1.,1.-a.y/r.y*2.,0.,1.);gl_PointSize=(a.z+1.)*d;vc=c;vh=h;}`;
const FS = `precision mediump float;varying vec4 vc;varying float vh;
void main(){float l=length(gl_PointCoord-.5)*2.;float e=.28;float f=1.-smoothstep(1.-e,1.,l);float k=smoothstep(.42,.42+e,l);float m=mix(f,f*k,vh);gl_FragColor=vec4(vc.rgb,1.)*vc.a*m;}`;

const LIGHT = [[211, 212, 222], [12, 13, 22]], DARK = [[70, 73, 96], [245, 245, 248]];

export function start(canvas: HTMLCanvasElement) {
  const slots: Slot[] = [...document.querySelectorAll<HTMLElement>('[data-shape]')].map((el) => ({ el, beat: el.closest<HTMLElement>('[data-beat]') ?? el, shape: el.dataset.shape!, r: el.getBoundingClientRect() }));
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl || !slots.length) return false;
  const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const small = innerWidth < 760;
  const N = Math.max(small ? 900 : 1500, slots[0].shape === 'planet' ? planet.land.length : 0);
  const data = new Float32Array(N * 8);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  ([['a', 3, 0], ['c', 4, 12], ['h', 1, 28]] as const).forEach(([n, k, off]) => { const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 32, off); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const uR = gl.getUniformLocation(pr, 'r'), uD = gl.getUniformLocation(pr, 'd');
  let dpr = 1, W = 0, H = 0, sharp = 1, slow = 0, count = 0; // sharp drops when a computer can't keep up
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2) * sharp; W = document.documentElement.clientWidth; H = innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; gl.viewport(0, 0, canvas.width, canvas.height); };
  size(); addEventListener('resize', () => { size(); wake(); });

  const night = document.querySelector<HTMLElement>('[data-night]');
  const A = new Float32Array(10), B = new Float32Array(10);
  const t0 = performance.now();
  let raf = 0, last = t0, pos = -1;
  // The points drift out of the cursor's way.
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, on: 0, goal: 0 };
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; if (!mouse.goal) { mouse.x = e.clientX; mouse.y = e.clientY; } mouse.tx = e.clientX; mouse.ty = e.clientY; mouse.goal = 1; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse.goal = 0; });
  const frame = (now: number) => {
    raf = 0;
    const time = still.matches ? 0 : (now - t0) / 1000;
    const gap = now - last, dt = Math.min(0.05, gap / 1000); last = now;
    if (gap < 400 && sharp === 1) { slow += gap; if (++count === 45) { if (slow / count > 38) { sharp *= 0.75; size(); } slow = count = 0; } }
    const ease = (k: number) => 1 - Math.exp(-dt * k);
    mouse.x += (mouse.tx - mouse.x) * ease(12); mouse.y += (mouse.ty - mouse.y) * ease(12); mouse.on += ((still.matches ? 0 : mouse.goal) - mouse.on) * ease(6);
    planet.onFrame?.();
    // Where are we between beats?
    let from = 0, mix = 0;
    for (const s of slots) s.r = s.el.getBoundingClientRect();
    for (let i = 1; i < slots.length; i++) {
      const top = slots[i].beat.getBoundingClientRect().top;
      const k = clamp((H * 0.72 - top) / (H * 0.55));
      if (k > 0) { from = i - 1; mix = still.matches ? (k > 0.5 ? 1 : 0) : k; }
    }
    // Ease toward where the scroll is, so a wheel's steps don't show.
    const want = from + mix;
    pos = pos < 0 || still.matches || Math.abs(want - pos) > 1.2 ? want : pos + (want - pos) * ease(24);
    if (Math.abs(want - pos) < 0.002) pos = want;
    from = Math.min(slots.length - 1, Math.floor(pos)); mix = pos - from;
    const a = slots[from], b = mix > 0 ? slots[from + 1] : null;
    const nr = night?.getBoundingClientRect(), night0 = document.documentElement.dataset.theme === 'dark';
    // Nothing to draw while the only shape is off screen.
    if (!b && (a.r.bottom < -40 || a.r.top > H + 40)) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (!still.matches && !document.hidden) wake(); return; }
    const reach = a.shape === 'planet' ? 64 : 105, force = (a.shape === 'planet' ? 9 : 20) * mouse.on;
    let seen = 0; // points behind the planet are skipped, so only about half are ever drawn
    for (let i = 0; i < N; i++) {
      SHAPES[a.shape](i, N, a, time, A);
      let o = A;
      if (b) {
        SHAPES[b.shape](i, N, b, time, B);
        const m = smooth(mix * 1.5 - noise(i) * 0.5);
        for (let k = 0; k < 10; k++) A[k] += (B[k] - A[k]) * m;
        o = A;
      }
      if (o[5] < 0.01) continue;
      if (force > 0.1) {
        const dx = o[0] - mouse.x, dy = o[1] - mouse.y, d = Math.hypot(dx, dy);
        if (d < reach && d > 0.01) { const f = (1 - d / reach) ** 2 * force; o[0] += (dx / d) * f; o[1] += (dy / d) * f; }
      }
      const j = seen++ * 8, y = o[1], s = clamp(o[3]);
      const dk = night0 ? 1 : nr ? clamp((y - nr.top - H * 0.12) / (H * 0.12)) * clamp((nr.bottom - H * 0.12 - y) / (H * 0.12)) : 0;
      data[j] = o[0]; data[j + 1] = y; data[j + 2] = o[2];
      for (let k = 0; k < 3; k++) {
        const l = LIGHT[0][k] + (LIGHT[1][k] - LIGHT[0][k]) * s, d = DARK[0][k] + (DARK[1][k] - DARK[0][k]) * s;
        const c = o[7 + k], v = c + (255 - c) * 0.18 * dk; // colours lift a little on dark
        const base = l + (d - l) * dk;
        data[j + 3 + k] = (base + (v - base) * o[6]) / 255;
      }
      data[j + 6] = o[5]; data[j + 7] = o[4];
    }
    gl.uniform2f(uR, W, H); gl.uniform1f(uD, dpr);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, seen * 8));
    gl.drawArrays(gl.POINTS, 0, seen);
    if (!still.matches && !document.hidden) wake();
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  still.addEventListener('change', wake);
  document.addEventListener('field:wake', wake);
  wake();
  document.documentElement.classList.add('has-field');
  return true;
}
