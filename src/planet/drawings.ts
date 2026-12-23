// Every drawing that can stand on the planet, as a few lines that turn into points.
// The box is 2 wide, from -1 to 1, and about 2 tall, standing on 0.
// To add one, draw it here and add its name to src/words/drawings.yaml.

export type Point = [across: number, up: number];

const TURN = Math.PI * 2;
const count = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Draws lines as points, this far apart. */
function createPen(gap: number) {
  const line = (x: number, y: number, toX: number, toY: number): Point[] => {
    const steps = Math.max(1, Math.round(Math.hypot(toX - x, toY - y) / gap));
    return count(steps + 1).map((i) => [x + ((toX - x) * i) / steps, y + ((toY - y) * i) / steps]);
  };
  const path = (...stops: Point[]) => stops.slice(1).flatMap((stop, i) => line(...stops[i], ...stop));
  /** `from` and `to` draw a part of it: 0 is on the right, 0.25 is on top. */
  const oval = (x: number, y: number, wide: number, tall = wide, from = 0, to = 1): Point[] => {
    const steps = Math.max(3, Math.round((Math.PI * (wide + tall) * (to - from)) / gap));
    return count(to - from < 1 ? steps + 1 : steps).map((i) => {
      const turn = (from + ((to - from) * i) / steps) * TURN;
      return [x + Math.cos(turn) * wide, y + Math.sin(turn) * tall];
    });
  };
  const box = (x: number, y: number, wide: number, tall: number) =>
    path([x, y], [x + wide, y], [x + wide, y + tall], [x, y + tall], [x, y]);
  const filledBox = (x: number, y: number, wide: number, tall: number) =>
    count(Math.floor(tall / gap + 0.01) + 1).flatMap((row) => line(x, y + row * gap, x + wide, y + row * gap));
  const disc = (x: number, y: number, radius: number) =>
    count(Math.ceil(radius / (gap * 1.15))).flatMap((ring) => oval(x, y, radius - ring * gap * 1.15));
  const ripple = (y: number, waves: number, height: number): Point[] => {
    const steps = Math.round(2.3 / gap);
    return count(steps + 1).map((i) => [-1 + (2 * i) / steps, y + Math.sin((i / steps) * TURN * waves) * height]);
  };
  /** Rows that get shorter toward the top. */
  const triangle = (y: number, half: number, tall: number) =>
    count(Math.ceil(tall / gap)).flatMap((row) => {
      const reach = half * (1 - (row * gap) / tall);
      return line(-reach, y + row * gap, reach, y + row * gap);
    });
  return { line, path, oval, box, filledBox, disc, ripple, triangle };
}
type Pen = ReturnType<typeof createPen>;

const DRAWINGS: Record<string, (pen: Pen) => Point[]> = {
  // ---- Trees, for lessons ----
  oak: ({ path, line, disc }) => [
    ...path([-0.1, 0], [-0.07, 0.7]), ...path([0.1, 0], [0.07, 0.7]), ...line(0, 0.55, 0.34, 0.92),
    ...disc(-0.46, 1, 0.36), ...disc(0.48, 1.05, 0.36), ...disc(0, 1.5, 0.44),
  ],
  pine: ({ box, triangle }) => [
    ...box(-0.09, 0, 0.18, 0.3), ...triangle(0.36, 0.72, 0.62), ...triangle(0.84, 0.56, 0.55), ...triangle(1.28, 0.4, 0.62),
  ],
  palm: ({ path }) => [
    ...path([-0.14, 0], [-0.02, 0.6], [0.1, 1.2]), ...path([0.04, 0], [0.12, 0.6], [0.2, 1.2]),
    ...([[-0.8, 0.95], [-0.75, 1.55], [-0.15, 1.9], [0.6, 1.85], [1, 1.4], [0.9, 0.85]] as Point[]).flatMap(([x, y]) => {
      const bend: Point = [(x + 0.15) / 2, Math.max(1.25, y) + 0.16];
      return [...path([0.15, 1.25], bend, [x, y]), ...path([0.15, 1.17], [bend[0], bend[1] - 0.12], [x, y])];
    }),
  ],

  // ---- Drawings for flags ----
  book: ({ path, line }) => [
    ...path([0, 0.2], [-0.45, 0.38], [-1, 0.25], [-1, 1.35], [-0.45, 1.5], [0, 1.3], [0.45, 1.5], [1, 1.35], [1, 0.25], [0.45, 0.38], [0, 0.2]),
    ...line(0, 0.2, 0, 1.3), ...line(-0.8, 1.05, -0.25, 1.1), ...line(-0.8, 0.72, -0.25, 0.77), ...line(0.25, 1.1, 0.8, 1.05), ...line(0.25, 0.77, 0.8, 0.72),
  ],
  browser: ({ box, line, oval }) => [
    ...box(-1, 0.15, 2, 1.6), ...line(-1, 1.45, 1, 1.45), [-0.82, 1.6], [-0.64, 1.6], [-0.46, 1.6], ...oval(-0.2, 0.8, 0.38), ...oval(0.2, 0.8, 0.38),
  ],
  calendar: ({ box, filledBox, line, disc }) => [
    ...box(-0.9, 0.1, 1.8, 1.5), ...filledBox(-0.9, 1.3, 1.8, 0.24), ...line(-0.5, 1.6, -0.5, 1.85), ...line(0.5, 1.6, 0.5, 1.85),
    ...[0.38, 0.7, 1.02].flatMap((y) => [-0.6, -0.3, 0, 0.3, 0.6].map((x): Point => [x, y])), ...disc(0.3, 0.7, 0.13),
  ],
  campus: ({ line, path }) => [
    ...line(-1, 0.05, 1, 0.05), ...line(-0.9, 0.17, 0.9, 0.17),
    ...[-0.72, -0.24, 0.24, 0.72].flatMap((x) => [...line(x - 0.06, 0.28, x - 0.06, 1), ...line(x + 0.06, 0.28, x + 0.06, 1)]),
    ...line(-0.95, 1.12, 0.95, 1.12), ...path([-0.95, 1.12], [0, 1.72], [0.95, 1.12]), [0, 1.36],
  ],
  cap: ({ path, line }) => [
    ...path([-1, 1.3], [0, 1.75], [1, 1.3], [0, 0.85], [-1, 1.3]), ...path([-0.55, 1.05], [-0.55, 0.5], [0, 0.28], [0.55, 0.5], [0.55, 1.05]),
    ...line(0.86, 1.28, 0.86, 0.55), [0.86, 0.42],
  ],
  cards: ({ box, path, line }) => [
    ...box(-0.62, 0.1, 1.5, 1), ...path([-0.62, 0.36], [-0.92, 0.36], [-0.92, 1.5], [0.6, 1.5], [0.6, 1.1]), ...line(-0.36, 0.78, 0.62, 0.78), ...line(-0.36, 0.45, 0.3, 0.45),
  ],
  circles: ({ oval, disc }) => [...oval(-0.36, 0.95, 0.68), ...oval(0.36, 0.95, 0.68), ...disc(0, 0.95, 0.2)],
  database: ({ oval, line }) => [
    ...oval(0, 1.55, 0.72, 0.22), ...[1.08, 0.62, 0.16].flatMap((y) => oval(0, y, 0.72, 0.22, 0.5, 1)),
    ...line(-0.72, 0.16, -0.72, 1.55), ...line(0.72, 0.16, 0.72, 1.55),
  ],
  eiffel: ({ path, line, oval }) => [
    ...path([-0.72, 0], [-0.4, 0.55], [-0.18, 1.1], [-0.04, 1.95]), ...path([0.72, 0], [0.4, 0.55], [0.18, 1.1], [0.04, 1.95]),
    ...line(-0.42, 0.55, 0.42, 0.55), ...line(-0.2, 1.1, 0.2, 1.1), ...oval(0, 0, 0.4, 0.38, 0, 0.5), [0, 2.05], [0, 2.15],
  ],
  hammer: ({ filledBox, path, box }) => [
    ...filledBox(-0.62, 1.25, 1, 0.36), ...path([0.38, 1.61], [0.85, 1.5], [0.98, 1.2], [0.38, 1.25]), ...box(-0.2, 0, 0.17, 1.25),
  ],
  journal: ({ box, line }) => [
    ...box(-0.66, 0.08, 1.4, 1.72), ...line(-0.4, 0.08, -0.4, 1.8), ...[0.55, 0.92, 1.29].flatMap((y) => line(-0.12, y, 0.5, y)), [-0.8, 0.4], [-0.8, 0.94], [-0.8, 1.48],
  ],
  medal: ({ path, oval, disc }) => [
    ...path([-0.5, 1.9], [-0.16, 1.12]), ...path([0.5, 1.9], [0.16, 1.12]), ...oval(0, 0.6, 0.56), ...disc(0, 0.6, 0.24),
  ],
  mountains: ({ path, disc }) => [
    ...path([-1.05, 0.05], [-0.3, 1.5], [0.45, 0.05], [-1.05, 0.05]), ...path([0.1, 0.72], [0.45, 1.1], [1.05, 0.05], [0.45, 0.05]),
    ...path([-0.55, 1], [-0.38, 0.86], [-0.25, 1.02], [-0.06, 0.98]), ...disc(0.72, 1.55, 0.2),
  ],
  observatory: ({ box, oval, path }) => [
    ...box(-0.78, 0, 1.56, 0.5), ...oval(0, 0.5, 0.74, 0.74, 0, 0.5), ...path([0.1, 0.85], [0.8, 1.72], [0.98, 1.56], [0.36, 0.78]), ...box(-0.16, 0, 0.32, 0.32),
  ],
  person: ({ disc, path }) => [
    ...disc(0, 1.55, 0.24), ...path([-0.85, 1.75], [-0.42, 1.12], [0.42, 1.12], [0.85, 1.75]), ...path([-0.27, 1.12], [-0.2, 0.62], [0.2, 0.62], [0.27, 1.12]),
    ...path([-0.2, 0.62], [-0.38, 0]), ...path([0.2, 0.62], [0.38, 0]),
  ],
  rook: ({ box, line, path }) => [
    ...box(-0.72, 0, 1.44, 0.26), ...line(-0.42, 0.4, -0.36, 1.1), ...line(0.42, 0.4, 0.36, 1.1),
    ...path([-0.36, 1.2], [-0.62, 1.38], [-0.62, 1.85], [-0.3, 1.85], [-0.3, 1.62], [0.3, 1.62], [0.3, 1.85], [0.62, 1.85], [0.62, 1.38], [0.36, 1.2], [-0.36, 1.2]),
  ],
  sport: ({ line, oval }) => [
    ...line(-1, 1.65, 1, 1.65), ...[-0.86, -0.7, 0.7, 0.86].flatMap((x) => line(x, 1.35, x, 1.95)),
    ...oval(0, 0.6, 0.58), ...line(0, 0.02, 0, 1.18), ...line(-0.58, 0.6, 0.58, 0.6), ...oval(-0.78, 0.6, 0.46, 0.5, -0.13, 0.13), ...oval(0.78, 0.6, 0.46, 0.5, 0.37, 0.63),
  ],
  swim: ({ disc, path, ripple }) => [
    ...disc(0.62, 1.25, 0.22), ...path([0.36, 1], [-0.1, 1.45], [-0.5, 1.2]), ...path([0.3, 0.92], [-0.75, 0.82]), ...ripple(0.5, 3, 0.1), ...ripple(0.15, 3, 0.1),
  ],
  tictactoe: ({ line, oval }) => [
    ...line(-0.32, 0.05, -0.32, 1.85), ...line(0.32, 0.05, 0.32, 1.85), ...line(-0.92, 0.65, 0.92, 0.65), ...line(-0.92, 1.25, 0.92, 1.25),
    ...line(-0.8, 1.42, -0.48, 1.74), ...line(-0.8, 1.74, -0.48, 1.42), ...oval(0.64, 0.35, 0.17),
  ],
  timeline: ({ line }) => [
    ...line(-1, 1.5, -0.25, 1.5), ...line(0.3, 1.5, 0.95, 1.5), ...line(-0.6, 0.95, 0.75, 0.95), ...line(-1, 0.4, -0.45, 0.4), ...line(0.3, 0.4, 1, 0.4),
    ...line(0.02, 0.05, 0.02, 1.85), [-0.12, 1.85], [0.16, 1.85],
  ],
  tower: ({ box }) => [...box(-0.5, 0, 1, 1.8), ...[0.45, 0.8, 1.15, 1.5].flatMap((y) => [-0.24, 0, 0.24].map((x): Point => [x, y]))],
  trophy: ({ path, line, box }) => [
    ...path([-0.5, 1.8], [-0.42, 1], [0, 0.68], [0.42, 1], [0.5, 1.8], [-0.5, 1.8]), ...path([-0.5, 1.65], [-0.86, 1.6], [-0.78, 1.15], [-0.44, 1.05]),
    ...path([0.5, 1.65], [0.86, 1.6], [0.78, 1.15], [0.44, 1.05]), ...line(0, 0.68, 0, 0.28), ...box(-0.4, 0, 0.8, 0.24),
  ],
  video: ({ box, line }) => [
    ...box(-1, 0.2, 2, 1.45), ...line(-0.28, 0.56, -0.28, 1.3), ...line(-0.17, 0.62, -0.17, 1.24), ...line(-0.05, 0.69, -0.05, 1.17),
    ...line(0.07, 0.75, 0.07, 1.11), ...line(0.19, 0.82, 0.19, 1.04), [0.31, 0.93], [0.41, 0.93],
  ],
  wave: ({ ripple }) => [...ripple(0.45, 2, 0.17), ...ripple(0.95, 2, 0.17), ...ripple(1.45, 2, 0.17)],
};

const TREES = ['oak', 'pine', 'palm'];
export const isTree = (name: string) => TREES.includes(name);
export const names = Object.keys(DRAWINGS);

/** A drawing's points. `loose` puts them further apart, for when it's shown small. */
export const draw = (name: string, loose = 1) => DRAWINGS[name](createPen(0.112 * loose));
