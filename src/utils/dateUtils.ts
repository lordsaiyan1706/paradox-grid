import type { Difficulty } from '../engine/types';

/** Day #1 of the daily challenge. */
export const EPOCH_KEY = '2026-12-01';

const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar date as YYYY-MM-DD (each player's own "today"). */
export function localDateKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function keyToUtcDays(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** Puzzle number for a date key (2026-12-01 → #1). */
export function dailyNumber(key: string): number {
  return keyToUtcDays(key) - keyToUtcDays(EPOCH_KEY) + 1;
}

/** Weekly difficulty rhythm: gentle start of the week, harder weekend. */
export function dailyDifficulty(key: string): Difficulty {
  const [y, m, d] = key.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sunday
  return (['medium', 'easy', 'easy', 'medium', 'medium', 'hard', 'hard'] as Difficulty[])[dow];
}

export function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export const formatNumber = (n: number) => `#${String(n).padStart(3, '0')}`;
