// Checkmate in one, for White. A board is written the usual chess way (FEN): capitals are white, numbers are empty squares.
// moves lists every move White can legally make, so the page needs no chess program.

export type Puzzle = { board: string; mate: [from: string, to: string]; moves: Record<string, string[]> };

export const PUZZLES: Puzzle[] = [
  {
    board: '6k1/5ppp/8/8/8/8/5PPP/4R1K1',
    mate: ['e1', 'e8'],
    moves: {
      g1: ['h1', 'f1'],
      e1: ['e8', 'e7', 'e6', 'e5', 'e4', 'e3', 'e2', 'f1', 'd1', 'c1', 'b1', 'a1'],
      h2: ['h3', 'h4'],
      g2: ['g3', 'g4'],
      f2: ['f3', 'f4'],
    },
  },
  {
    board: '6rk/6pp/8/6N1/8/8/5PPP/6K1',
    mate: ['g5', 'f7'],
    moves: {
      g5: ['h7', 'f7', 'e6', 'e4', 'h3', 'f3'],
      g1: ['h1', 'f1'],
      h2: ['h3', 'h4'],
      g2: ['g3', 'g4'],
      f2: ['f3', 'f4'],
    },
  },
  {
    board: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR',
    mate: ['f3', 'f7'],
    moves: {
      c4: ['f7', 'e6', 'a6', 'd5', 'b5', 'd3', 'b3', 'e2', 'f1'],
      f3: ['f7', 'f6', 'h5', 'f5', 'g4', 'f4', 'h3', 'g3', 'e3', 'd3', 'c3', 'b3', 'a3', 'e2', 'd1'],
      g1: ['h3', 'e2'],
      e1: ['e2', 'f1', 'd1'],
      b1: ['c3', 'a3'],
      h2: ['h3', 'h4'],
      g2: ['g3', 'g4'],
      d2: ['d3', 'd4'],
      c2: ['c3'],
      b2: ['b3', 'b4'],
      a2: ['a3', 'a4'],
    },
  },
];
