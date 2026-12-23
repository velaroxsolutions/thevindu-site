// The picture for each project, made of points. Filled means it's there, hollow means not yet.
// To draw one for a new project, add a function under its id. Without one, it gets a plain grid.

export type ArtPoint = {
  x: number;
  y: number;
  r: number;
  hollow?: boolean;
  bright?: boolean;
  /** Which part of the picture it belongs to. ProjectArt.astro moves each part on hover. */
  part?: string;
  /** How long it waits before it moves, in milliseconds. */
  wait?: number;
};

const TURN = Math.PI * 2;
const count = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Two people, each opening up in layers toward the other. */
function aperis(): ArtPoint[] {
  const person = (middle: number, side: 1 | -1, part: string) =>
    count(6).flatMap((layer) =>
      count(7 * (layer + 1)).map((i) => {
        const turn = (i / (7 * (layer + 1))) * TURN;
        const x = middle + Math.cos(turn) * (layer + 1) * 13;
        return { x, y: 100 + Math.sin(turn) * (layer + 1) * 13, r: 3.1, hollow: (x - middle) * side < -8, part, wait: (layer + 1) * 90 };
      }),
    );
  return [...person(118, 1, 'left'), ...person(242, -1, 'right'), { x: 180, y: 100, r: 5, bright: true, part: 'meet' }];
}

/** A queue of posts: filled ones went out, hollow ones wait. */
function cadence(): ArtPoint[] {
  return count(28 * 7).map((i) => {
    const column = i % 28, row = Math.floor(i / 28);
    const waiting = row > Math.abs(Math.sin(column * 0.45)) * 7;
    return { x: 18 + column * 12, y: 172 - row * 24, r: 3.6, hollow: waiting, part: waiting ? 'later' : 'sent', wait: column * 42 + row * 14 };
  });
}

/** Three tracks of clips, and one saved edit that gets reused. */
function motif(): ArtPoint[] {
  const clips = [[0, 7], [8, 11], [13, 22], [2, 9], [11, 14], [16, 24], [0, 4], [6, 15], [18, 21]];
  const reused = [1, 4, 8];
  return clips.flatMap(([from, to], clip) =>
    count((to - from + 1) * 3).map((i) => {
      const column = from + Math.floor(i / 3), row = i % 3, saved = reused.includes(clip);
      return { x: 24 + column * 13, y: 30 + Math.floor(clip / 3) * 54 + row * 13, r: 4, bright: saved, hollow: !saved && (column + row) % 4 === 0, part: saved ? 'saved' : undefined, wait: clip * 130 };
    }),
  );
}

/** A game one move from winning. On hover it plays the move. */
function ticTacToe(): ArtPoint[] {
  const lines = count(26).flatMap((i) => [0, 1].flatMap((k) => [{ x: 149 + k * 61, y: 12 + i * 7, r: 1.8 }, { x: 92 + i * 7, y: 70 + k * 61, r: 1.8 }]));
  const winning = [2, 4, 6];
  const marks = [...'XOXOXOXXO'].flatMap((mark, square): ArtPoint[] => {
    const x = 119 + (square % 3) * 61, y = 40 + Math.floor(square / 3) * 61;
    if (mark === 'O') return count(12).map((k) => ({ x: x + Math.cos((k / 12) * TURN) * 17, y: y + Math.sin((k / 12) * TURN) * 17, r: 3.2, hollow: true }));
    const part = square === 6 ? 'move' : winning.includes(square) ? 'line' : undefined;
    const cross = [-2, -1, 0, 1, 2].flatMap((k) => (k ? [{ x: x + k * 8, y: y + k * 8 }, { x: x + k * 8, y: y - k * 8 }] : [{ x, y }]));
    return cross.map((p) => ({ ...p, r: 3.2, part }));
  });
  return [...lines, ...marks];
}

/** Three flashcards, one behind the other. */
function athenyx(): ArtPoint[] {
  return count(3).flatMap((card) =>
    count(11 * 8).flatMap((i) => {
      const column = i % 11, row = Math.floor(i / 11), front = card === 2;
      if (!front && column && row) return [];
      return [{ x: 70 + card * 36 + column * 13, y: 26 + card * 22 + row * 13, r: 3.2, hollow: !front || (row > 1 && row < 5 && column > 6), part: ['back', undefined, 'front'][card] }];
    }),
  );
}

/** Days in a row, with today reaching back to older ones. */
function reflct(): ArtPoint[] {
  const days = count(17).map((i) => ({ x: 28 + i * 19, y: 160, r: 5, hollow: i % 4 === 1, part: 'day', wait: i * 45 }));
  const links = [[0, 6], [4, 12], [8, 16]].flatMap(([from, to]) => {
    const start = 28 + from * 19, half = ((to - from) * 19) / 2;
    return count(25).map((i) => {
      const turn = Math.PI * ((i + 1) / 26), x = start + half - Math.cos(turn) * half;
      return { x, y: 150 - Math.sin(turn) * half * 1.35, r: 2.2, part: 'link', wait: x * 2.4 };
    });
  });
  return [...days, ...links];
}

const plain = () => count(27 * 14).map((i) => ({ x: 24 + (i % 27) * 12, y: 22 + Math.floor(i / 27) * 12, r: 3.2, hollow: (i * 7) % 11 < 4 }));

const ART: Record<string, () => ArtPoint[]> = { aperis, cadence, motif, 'tic-tac-toe': ticTacToe, athenyx, reflct };

export const art = (project: string) => (ART[project] ?? plain)();
