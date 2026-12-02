import type { Rng } from './seededRandom';
import { CELLS, SIZE, type Board, type Bit } from './types';

/** All 6 rows with exactly two Knights. */
const BALANCED_ROWS: Bit[][] = [];
for (let m = 0; m < 16; m++) {
  const bits = [0, 1, 2, 3].map((b) => ((m >> b) & 1) as Bit);
  if (bits.reduce<number>((s, x) => s + x, 0) === 2) BALANCED_ROWS.push(bits);
}

/** True iff the board is 16 bits with exactly two Knights in every row and column. */
export function isBalanced(board: readonly number[]): boolean {
  if (board.length !== CELLS) return false;
  for (let k = 0; k < SIZE; k++) {
    let row = 0;
    let col = 0;
    for (let j = 0; j < SIZE; j++) {
      const a = board[k * SIZE + j];
      const b = board[j * SIZE + k];
      if ((a !== 0 && a !== 1) || (b !== 0 && b !== 1)) return false;
      row += a;
      col += b;
    }
    if (row !== 2 || col !== 2) return false;
  }
  return true;
}

/**
 * Rejection sampling: each row is drawn from the six two-Knight rows and the
 * board is rejected unless every column also holds exactly two Knights.
 */
export function generateTruthMatrix(rng: Rng): Board {
  for (;;) {
    const board: Board = [];
    for (let r = 0; r < SIZE; r++) board.push(...rng.pick(BALANCED_ROWS));
    if (isBalanced(board)) return board;
  }
}

/** Exhaustive list of all 90 balanced 4×4 boards (used for tests and cross-checks). */
export function allBalancedBoards(): Board[] {
  const out: Board[] = [];
  const rec = (rows: Bit[][]) => {
    if (rows.length === SIZE) {
      const b = rows.flat() as Board;
      if (isBalanced(b)) out.push(b);
      return;
    }
    for (const r of BALANCED_ROWS) rec([...rows, r]);
  };
  rec([]);
  return out;
}
