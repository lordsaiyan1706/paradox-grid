import type { GameMode } from '../engine/gameLogic';
import type { Difficulty } from '../engine/types';

export interface GameRecord {
  puzzleId: string;
  mode: GameMode;
  dateKey?: string;
  dailyNumber?: number;
  difficulty: Difficulty;
  won: boolean;
  timeMs: number;
  mistakes: number;
  clues: number;
  hints: number;
  score: number;
  finishedAt: number;
}

export interface Statistics {
  played: number;
  won: number;
  currentStreak: number;
  bestStreak: number;
  totalWinTimeMs: number;
  totalMistakes: number;
  totalClues: number;
  history: GameRecord[];
  daily: Record<string, GameRecord>;
}

export const emptyStatistics = (): Statistics => ({
  played: 0,
  won: 0,
  currentStreak: 0,
  bestStreak: 0,
  totalWinTimeMs: 0,
  totalMistakes: 0,
  totalClues: 0,
  history: [],
  daily: {},
});

/** Pure reducer: add a finished game to the statistics. Each puzzle id is recorded at most once. */
export function recordGame(stats: Statistics, r: GameRecord): Statistics {
  if (stats.history.some((h) => h.puzzleId === r.puzzleId)) return stats;
  if (r.mode === 'daily' && r.dateKey && stats.daily[r.dateKey]) return stats;
  const currentStreak = r.won ? stats.currentStreak + 1 : 0;
  return {
    played: stats.played + 1,
    won: stats.won + (r.won ? 1 : 0),
    currentStreak,
    bestStreak: Math.max(stats.bestStreak, currentStreak),
    totalWinTimeMs: stats.totalWinTimeMs + (r.won ? r.timeMs : 0),
    totalMistakes: stats.totalMistakes + r.mistakes,
    totalClues: stats.totalClues + r.clues,
    history: [r, ...stats.history].slice(0, 200),
    daily: r.mode === 'daily' && r.dateKey ? { ...stats.daily, [r.dateKey]: r } : stats.daily,
  };
}

export function summarise(s: Statistics) {
  return {
    played: s.played,
    won: s.won,
    winPct: s.played ? Math.round((s.won / s.played) * 100) : 0,
    currentStreak: s.currentStreak,
    bestStreak: s.bestStreak,
    avgTimeMs: s.won ? s.totalWinTimeMs / s.won : 0,
    avgMistakes: s.played ? s.totalMistakes / s.played : 0,
    avgClues: s.played ? s.totalClues / s.played : 0,
  };
}
