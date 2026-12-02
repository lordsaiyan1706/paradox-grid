import { describe, expect, it } from 'vitest';
import { colCells, rowCells } from '../grid';
import { Rng } from '../seededRandom';
import { allBalancedBoards, generateTruthMatrix, isBalanced } from '../truthMatrix';
import { REF, board } from './helpers';

const knights = (b: number[], cells: number[]) => cells.filter((c) => b[c] === 1).length;

describe('truth matrix', () => {
  it('there are exactly 90 balanced 4×4 boards', () => {
    const all = allBalancedBoards();
    expect(all).toHaveLength(90);
    expect(new Set(all.map((b) => b.join(''))).size).toBe(90);
  });

  it('generated matrices have exactly two Knights per row and per column', () => {
    const rng = new Rng(42);
    for (let n = 0; n < 500; n++) {
      const b = generateTruthMatrix(rng);
      expect(b).toHaveLength(16);
      for (let k = 0; k < 4; k++) {
        expect(knights(b, rowCells(k))).toBe(2);
        expect(knights(b, colCells(k))).toBe(2);
      }
      expect(isBalanced(b)).toBe(true);
    }
  });

  it('generation is deterministic for a seed and covers many boards', () => {
    const a = new Rng(7);
    const b = new Rng(7);
    const seen = new Set<string>();
    for (let n = 0; n < 300; n++) {
      const x = generateTruthMatrix(a);
      expect(x).toEqual(generateTruthMatrix(b));
      seen.add(x.join(''));
    }
    expect(seen.size).toBeGreaterThan(60);
  });

  it('isBalanced rejects invalid boards', () => {
    expect(isBalanced(REF)).toBe(true);
    expect(isBalanced(board('KKKN', 'NNKK', 'KNNN', 'NKNK'))).toBe(false); // row A has 3 Knights
    expect(isBalanced(board('KKNN', 'KKNN', 'NNKK', 'NNKK'))).toBe(true); // block pattern is still balanced
    expect(isBalanced(board('KKNN', 'KNKN', 'KNNK', 'NKKN'))).toBe(false); // col 1 has 3 Knights
    expect(isBalanced(REF.slice(0, 15))).toBe(false);
  });
});
