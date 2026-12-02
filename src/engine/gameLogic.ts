import { CELLS, type Difficulty, type Puzzle } from './types';

export type Mark = 'K' | 'N' | null;
export type GameMode = 'daily' | 'practice';
export type GameStatus = 'playing' | 'won' | 'lost';

export const MAX_MISTAKES = 3;

export interface CheckResult {
  newlyConfirmed: number[];
  wrong: number[];
  /** Monotonic id so the UI can animate each check once. */
  seq: number;
}

export interface GameState {
  puzzleId: string;
  mode: GameMode;
  difficulty: Difficulty;
  dateKey?: string;
  dailyNumber?: number;
  revealed: boolean[];
  revealOrder: number[];
  marks: Mark[];
  confirmed: boolean[];
  mistakes: number;
  status: GameStatus;
  elapsedMs: number;
  hintsUsed: number;
  lastCheck: CheckResult | null;
  /** Statistics already recorded for this game. */
  recorded: boolean;
}

export function createGame(
  puzzle: Puzzle,
  mode: GameMode,
  meta: { dateKey?: string; dailyNumber?: number } = {},
): GameState {
  const revealed = new Array(CELLS).fill(false);
  puzzle.initialRevealed.forEach((i) => (revealed[i] = true));
  return {
    puzzleId: puzzle.id,
    mode,
    difficulty: puzzle.difficulty,
    ...meta,
    revealed,
    revealOrder: [...puzzle.initialRevealed],
    marks: new Array(CELLS).fill(null),
    confirmed: new Array(CELLS).fill(false),
    mistakes: 0,
    status: 'playing',
    elapsedMs: 0,
    hintsUsed: 0,
    lastCheck: null,
    recorded: false,
  };
}

export const cluesRevealed = (s: GameState) => s.revealed.filter(Boolean).length;

/** Reveal a character's statement. Never exposes identity. */
export function revealCell(s: GameState, i: number): GameState {
  if (s.status !== 'playing' || s.revealed[i]) return s;
  const revealed = [...s.revealed];
  revealed[i] = true;
  return { ...s, revealed, revealOrder: [...s.revealOrder, i] };
}

/** Set a player marking. Confirmed cells are locked. */
export function setMark(s: GameState, i: number, mark: Mark): GameState {
  if (s.status !== 'playing' || s.confirmed[i] || s.marks[i] === mark) return s;
  const marks = [...s.marks];
  marks[i] = mark;
  return { ...s, marks };
}

/** Unconfirmed cells that currently carry a marking. */
export const pendingMarks = (s: GameState) => s.marks.map((m, i) => (m !== null && !s.confirmed[i] ? i : -1)).filter((i) => i >= 0);

/**
 * Check the player's markings against the hidden solution.
 * - correct marks become confirmed (locked)
 * - wrong marks are cleared and reported; any wrong mark costs one mistake
 * - unmarked cells are never penalised
 */
export function checkBoard(s: GameState, puzzle: Puzzle): GameState {
  if (s.status !== 'playing') return s;
  const pending = pendingMarks(s);
  if (!pending.length) return s;
  const confirmed = [...s.confirmed];
  const marks = [...s.marks];
  const newlyConfirmed: number[] = [];
  const wrong: number[] = [];
  for (const i of pending) {
    const truth = puzzle.solution[i] === 1 ? 'K' : 'N';
    if (marks[i] === truth) {
      confirmed[i] = true;
      newlyConfirmed.push(i);
    } else {
      wrong.push(i);
      marks[i] = null;
    }
  }
  const mistakes = s.mistakes + (wrong.length ? 1 : 0);
  let status: GameStatus = 'playing';
  if (confirmed.every(Boolean)) status = 'won';
  else if (mistakes >= MAX_MISTAKES) status = 'lost';
  return {
    ...s,
    confirmed,
    marks,
    mistakes,
    status,
    lastCheck: { newlyConfirmed, wrong, seq: (s.lastCheck?.seq ?? 0) + 1 },
  };
}

export const isVictory = (s: GameState) => s.status === 'won';
export const isGameOver = (s: GameState) => s.status !== 'playing';

/**
 * Score: 1000 base, -150 per mistake, -40 per clue revealed beyond par,
 * +100 bonus for solving at or under par, -25 per hint level used.
 */
export function computeScore(s: GameState, puzzle: Puzzle): number {
  if (s.status !== 'won') return 0;
  const clues = cluesRevealed(s);
  let score = 1000 - 150 * s.mistakes - 25 * s.hintsUsed - 40 * Math.max(0, clues - puzzle.par);
  if (clues <= puzzle.par) score += 100;
  return Math.max(100, score);
}
