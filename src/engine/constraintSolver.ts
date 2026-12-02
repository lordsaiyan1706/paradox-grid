import { involvedCells, isConsistent } from './statementDefinitions';
import { CELLS, SIZE, type Bit, type Board, type Knowledge, type Statement } from './types';

export interface SolveResult {
  /** Number of models found (capped at `limit`). */
  count: number;
  solutions: Board[];
  /** Search nodes visited (for diagnostics). */
  nodes: number;
}

/**
 * Exact backtracking solver over the 16 Boolean variables.
 *
 * Constraints enforced:
 *  1. every row has exactly two Knights
 *  2. every column has exactly two Knights
 *  3. every given statement: speaker is Knight ⇔ statement is true
 *  4. optional fixed cells (`known`)
 *
 * Cells are assigned in row-major order. Row/column counts are pruned eagerly,
 * and each statement is checked as soon as the last cell it involves is assigned.
 */
export function solve(statements: readonly Statement[], options: { limit?: number; known?: Knowledge } = {}): SolveResult {
  const limit = options.limit ?? 2;
  const known = options.known;
  // Bucket statements by the index of the last variable they depend on.
  const checkAt: Statement[][] = Array.from({ length: CELLS }, () => []);
  for (const s of statements) {
    const cells = involvedCells(s);
    checkAt[cells[cells.length - 1]].push(s);
  }

  const board = new Array<Bit>(CELLS).fill(0) as Board;
  const rowK = new Array(SIZE).fill(0);
  const rowN = new Array(SIZE).fill(0);
  const colK = new Array(SIZE).fill(0);
  const colN = new Array(SIZE).fill(0);
  const solutions: Board[] = [];
  let nodes = 0;

  const rec = (i: number): boolean => {
    if (i === CELLS) {
      solutions.push([...board]);
      return solutions.length >= limit;
    }
    const r = Math.floor(i / SIZE);
    const c = i % SIZE;
    const options: Bit[] = known && known[i] !== null && known[i] !== undefined ? [known[i] as Bit] : [1, 0];
    for (const v of options) {
      nodes++;
      if (v === 1 ? rowK[r] >= 2 || colK[c] >= 2 : rowN[r] >= 2 || colN[c] >= 2) continue;
      board[i] = v;
      if (v === 1) {
        rowK[r]++;
        colK[c]++;
      } else {
        rowN[r]++;
        colN[c]++;
      }
      let ok = true;
      for (const s of checkAt[i]) {
        if (!isConsistent(s, board)) {
          ok = false;
          break;
        }
      }
      const stop = ok && rec(i + 1);
      if (v === 1) {
        rowK[r]--;
        colK[c]--;
      } else {
        rowN[r]--;
        colN[c]--;
      }
      if (stop) return true;
    }
    return false;
  };
  rec(0);
  return { count: solutions.length, solutions, nodes };
}

export const countSolutions = (statements: readonly Statement[], limit = 2, known?: Knowledge) =>
  solve(statements, { limit, known }).count;

export const hasUniqueSolution = (statements: readonly Statement[]) => countSolutions(statements, 2) === 1;
