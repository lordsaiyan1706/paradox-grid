import { describe, expect, it } from 'vitest';
import { countSolutions, hasUniqueSolution, solve } from '../constraintSolver';
import { generatePuzzle } from '../puzzleGenerator';
import { validatePuzzle } from '../puzzleValidator';
import { Rng } from '../seededRandom';
import { isConsistent } from '../statementDefinitions';
import { generateStatements } from '../statementGenerator';
import { allBalancedBoards, isBalanced } from '../truthMatrix';
import type { Statement } from '../types';
import { REF, st } from './helpers';

const bruteForce = (stmts: Statement[]) => allBalancedBoards().filter((b) => stmts.every((s) => isConsistent(s, b))).length;

describe('constraint solver', () => {
  it('with no statements there are exactly 90 models (row/column constraints only)', () => {
    expect(solve([], { limit: 1000 }).count).toBe(90);
    for (const b of solve([], { limit: 1000 }).solutions) expect(isBalanced(b)).toBe(true);
  });

  it('agrees with brute force over all 90 boards on random statement subsets', () => {
    const rng = new Rng(2024);
    const boards = allBalancedBoards();
    for (let n = 0; n < 150; n++) {
      const b = boards[rng.int(boards.length)];
      const all = generateStatements(b, rng, rng.pick(['easy', 'medium', 'hard'] as const));
      const subset = all.filter(() => rng.bool(0.35));
      expect(solve(subset, { limit: 1000 }).count).toBe(bruteForce(subset));
    }
  });

  it('every model it returns satisfies all constraints', () => {
    const stmts = [st('A1', { kind: 'neighbour_is', dir: 'right', knight: true })];
    const res = solve(stmts, { limit: 1000 });
    expect(res.count).toBe(bruteForce(stmts));
    for (const b of res.solutions) {
      expect(isBalanced(b)).toBe(true);
      expect(isConsistent(stmts[0], b)).toBe(true);
    }
  });

  it('detects a unique solution', () => {
    const p = generatePuzzle(123, { difficulty: 'medium', allowFallback: false });
    const res = solve(p.statements, { limit: 5 });
    expect(res.count).toBe(1);
    expect(res.solutions[0]).toEqual(p.solution);
    expect(hasUniqueSolution(p.statements)).toBe(true);
  });

  it('detects and rejects ambiguous puzzles', () => {
    // A handful of statements cannot pin down the board.
    const few = [
      st('A1', { kind: 'neighbour_is', dir: 'right', knight: true }),
      st('B2', { kind: 'cell_is', target: 10, knight: true }),
    ];
    expect(countSolutions(few, 2)).toBe(2);
    expect(hasUniqueSolution(few)).toBe(false);

    // Search for a full 16-statement set that has more than one model: the validator must reject it.
    const rng = new Rng(31337);
    const boards = allBalancedBoards();
    let found = 0;
    for (let n = 0; n < 400 && found < 5; n++) {
      const b = boards[rng.int(boards.length)];
      const stmts = generateStatements(b, rng, 'easy');
      if (countSolutions(stmts, 2) < 2) continue;
      found++;
      const report = validatePuzzle({
        id: 'ambiguous', seed: 0, difficulty: 'easy', solution: b, statements: stmts,
        initialRevealed: [0, 1], par: 16, contradictionSteps: 0,
      });
      expect(report.solutionCount).toBe(2);
      expect(report.valid).toBe(false);
      expect(report.deducible).toBe(false);
    }
    expect(found).toBeGreaterThan(0);
  });

  it('REF board is consistent with statements built from it', () => {
    const rng = new Rng(1);
    const stmts = generateStatements(REF, rng, 'medium');
    expect(solve(stmts, { limit: 100 }).solutions.some((b) => b.join() === REF.join())).toBe(true);
  });
});
