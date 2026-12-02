import { dailyDifficulty } from '../utils/dateUtils';
import { generatePuzzle } from './puzzleGenerator';
import { hashString } from './seededRandom';
import type { Puzzle } from './types';

/** Seed depends only on the date key, so every player gets the same puzzle. */
export const dailySeed = (dateKey: string) => hashString(`paradox-grid:daily:${dateKey}`);

export function getDailyPuzzle(dateKey: string): Puzzle {
  const p = generatePuzzle(dailySeed(dateKey), { difficulty: dailyDifficulty(dateKey) });
  return { ...p, id: `daily-${dateKey}` };
}

export function getPracticePuzzle(seed: number, difficulty: Puzzle['difficulty']): Puzzle {
  return generatePuzzle(seed >>> 0, { difficulty });
}
