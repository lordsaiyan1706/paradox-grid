import { countSolutions } from './constraintSolver';
import { deduce, emptyKnowledge, propagate } from './deductionEngine';
import { isConsistent } from './statementDefinitions';
import { isBalanced } from './truthMatrix';
import type { Knowledge, Puzzle, Statement } from './types';

const known = (k: Knowledge) => k.filter((x) => x !== null).length;

/**
 * Picks which hidden statement is most useful to reveal next, given current
 * knowledge. Deterministic: maximises cells resolved by basic propagation, then
 * by full deduction, ties broken by lowest index.
 */
export function bestClueToReveal(
  statements: readonly Statement[],
  revealed: ReadonlySet<number>,
  knowledge: Knowledge,
): number | null {
  const hidden = statements.map((_, i) => i).filter((i) => !revealed.has(i));
  if (!hidden.length) return null;
  const base = statements.filter((_, i) => revealed.has(i));
  const before = known(knowledge);
  let best: number | null = null;
  let bestGain = 0;
  for (const i of hidden) {
    const res = propagate(knowledge, [...base, statements[i]]);
    const gain = res.contradiction ? 0 : known(res.knowledge) - before;
    if (gain > bestGain) {
      bestGain = gain;
      best = i;
    }
  }
  if (best !== null) return best;
  for (const i of hidden) {
    const res = deduce(knowledge, [...base, statements[i]]);
    const gain = known(res.knowledge) - before;
    if (gain > bestGain) {
      bestGain = gain;
      best = i;
    }
  }
  return best ?? hidden[0];
}

export interface SimulationResult {
  solved: boolean;
  /** Clues revealed by the reference solver when the board was solved (including the starting ones). */
  cluesUsed: number;
  contradictionSteps: number;
  totalSteps: number;
  revealOrder: number[];
}

/**
 * Simulates a careful player: deduce everything possible from revealed clues,
 * and when stuck reveal the most useful hidden statement. Never guesses.
 */
export function simulateSolve(statements: readonly Statement[], initialRevealed: readonly number[]): SimulationResult {
  const revealed = new Set(initialRevealed);
  const revealOrder = [...initialRevealed];
  let k = emptyKnowledge();
  let contradictionSteps = 0;
  let totalSteps = 0;
  for (;;) {
    const res = deduce(
      k,
      statements.filter((_, i) => revealed.has(i)),
    );
    k = res.knowledge;
    contradictionSteps += res.contradictionSteps;
    totalSteps += res.steps.length;
    if (res.solved) return { solved: true, cluesUsed: revealed.size, contradictionSteps, totalSteps, revealOrder };
    const next = bestClueToReveal(statements, revealed, k);
    if (next === null) return { solved: false, cluesUsed: revealed.size, contradictionSteps, totalSteps, revealOrder };
    revealed.add(next);
    revealOrder.push(next);
  }
}

export interface ValidationReport {
  valid: boolean;
  errors: string[];
  solutionCount: number;
  deducible: boolean;
}

/** Full integrity check for a puzzle. */
export function validatePuzzle(p: Puzzle): ValidationReport {
  const errors: string[] = [];
  if (!isBalanced(p.solution)) errors.push('solution is not a balanced 2-per-row/column matrix');
  if (p.statements.length !== 16) errors.push('puzzle must have 16 statements');
  p.statements.forEach((s, i) => {
    if (s.speaker !== i) errors.push(`statement ${i} has wrong speaker`);
    if (!isConsistent(s, p.solution)) errors.push(`statement ${s.id} contradicts the speaker's nature`);
    if (s.refs.some((r) => r < 0 || r > 15)) errors.push(`statement ${s.id} references a missing cell`);
  });
  if (p.initialRevealed.length !== 2 || new Set(p.initialRevealed).size !== 2) errors.push('need two distinct starting clues');
  const solutionCount = countSolutions(p.statements, 2);
  if (solutionCount !== 1) errors.push(`expected exactly 1 solution, found ${solutionCount}${solutionCount >= 2 ? '+' : ''}`);
  const full = deduce(emptyKnowledge(), p.statements);
  const deducible = full.solved && full.knowledge.every((v, i) => v === p.solution[i]);
  if (!deducible) errors.push('not solvable by logical deduction alone');
  return { valid: errors.length === 0, errors, solutionCount, deducible };
}
