import { hasUniqueSolution } from './constraintSolver';
import { emptyKnowledge, propagate } from './deductionEngine';
import { FALLBACK_PUZZLES } from './fallbackPuzzles';
import { rowOf } from './grid';
import { simulateSolve } from './puzzleValidator';
import { Rng, hashString } from './seededRandom';
import { generateStatementFor, generateStatements } from './statementGenerator';
import { generateTruthMatrix } from './truthMatrix';
import type { Board, Difficulty, Puzzle, Statement } from './types';

export interface GenerateOptions {
  difficulty: Difficulty;
  /** Max boards to try before using a verified fallback puzzle. */
  maxAttempts?: number;
  /** Disable fallback (used by validation so failures are counted honestly). */
  allowFallback?: boolean;
}

export interface GenerateStats {
  attempts: number;
  usedFallback: boolean;
}

/** Map the reference solve onto a difficulty band. */
export function rateDifficulty(contradictionSteps: number): Difficulty {
  if (contradictionSteps === 0) return 'easy';
  if (contradictionSteps <= 2) return 'medium';
  return 'hard';
}

const BAND: Record<Difficulty, number> = { easy: 0, medium: 1, hard: 2 };

/**
 * Choose two starting clues that give the player a foothold: prefer the pair that
 * unlocks the most cells by direct deduction, from different rows when possible.
 */
export function chooseInitialClues(statements: readonly Statement[], rng: Rng): number[] {
  const order = rng.shuffle([...Array(16).keys()]);
  let best: number[] = [order[0], order[1]];
  let bestScore = -1;
  for (let x = 0; x < 16; x++) {
    for (let y = x + 1; y < 16; y++) {
      const a = order[x];
      const b = order[y];
      const res = propagate(emptyKnowledge(), [statements[a], statements[b]]);
      if (res.contradiction) continue;
      const gained = res.knowledge.filter((v) => v !== null).length;
      // Reward a foothold but avoid giving away too much at once.
      let score = gained === 0 ? 0 : 10 - Math.abs(gained - 2);
      if (rowOf(a) !== rowOf(b)) score += 0.5;
      if (score > bestScore) {
        bestScore = score;
        best = [a, b];
      }
    }
  }
  return best.sort((p, q) => p - q);
}

/**
 * Try to turn a board + statements into a uniquely solvable, deducible puzzle by
 * re-rolling individual statements a few times (local repair).
 */
function attemptBoard(board: Board, rng: Rng, difficulty: Difficulty): Statement[] | null {
  let statements = generateStatements(board, rng, difficulty);
  for (let repair = 0; repair < 6; repair++) {
    if (hasUniqueSolution(statements)) return statements;
    const i = rng.int(16);
    statements = [...statements];
    statements[i] = generateStatementFor(board, i, rng, difficulty, new Set(statements.map((s) => s.id)));
  }
  return hasUniqueSolution(statements) ? statements : null;
}

/**
 * Deterministic puzzle generation: the same seed + difficulty always yields the
 * same puzzle. Pipeline: balanced matrix → consistent statements → exact uniqueness
 * check (backtracking solver) → deduction check (no guessing) → difficulty rating.
 */
export function generatePuzzle(seed: number, opts: GenerateOptions, stats?: GenerateStats): Puzzle {
  const { difficulty, maxAttempts = 60, allowFallback = true } = opts;
  const rng = new Rng(seed ^ hashString(difficulty));
  let lastValid: Puzzle | null = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (stats) stats.attempts = attempt;
    const board = generateTruthMatrix(rng);
    const statements = attemptBoard(board, rng, difficulty);
    if (!statements) continue;
    const initialRevealed = chooseInitialClues(statements, rng);
    const sim = simulateSolve(statements, initialRevealed);
    if (!sim.solved) continue;
    const rated = rateDifficulty(sim.contradictionSteps);
    const puzzle: Puzzle = {
      id: `${difficulty}-${seed.toString(36)}`,
      seed,
      difficulty: rated,
      solution: board,
      statements,
      initialRevealed,
      par: sim.cluesUsed,
      contradictionSteps: sim.contradictionSteps,
    };
    if (rated === difficulty) return puzzle;
    // Otherwise remember the closest band found so far.
    if (!lastValid || Math.abs(BAND[rated] - BAND[difficulty]) < Math.abs(BAND[lastValid.difficulty] - BAND[difficulty]))
      lastValid = puzzle;
  }
  if (stats) stats.usedFallback = !lastValid;
  if (lastValid) return lastValid;
  if (!allowFallback) throw new Error(`generation failed for seed ${seed}`);
  const pool = FALLBACK_PUZZLES.filter((p) => p.difficulty === difficulty);
  const list = pool.length ? pool : FALLBACK_PUZZLES;
  return { ...list[seed % list.length] };
}
