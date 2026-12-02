import { describe, expect, it } from 'vitest';
import { MAX_MISTAKES, checkBoard, cluesRevealed, computeScore, createGame, revealCell, setMark, type GameState, type Mark } from '../gameLogic';
import { generatePuzzle } from '../puzzleGenerator';
import { buildShareText } from '../../utils/shareResults';
import { emptyStatistics, recordGame, summarise, type GameRecord } from '../../utils/statistics';

const puzzle = generatePuzzle(31, { difficulty: 'medium' });
const truth = (i: number): Mark => (puzzle.solution[i] === 1 ? 'K' : 'N');
const wrong = (i: number): Mark => (puzzle.solution[i] === 1 ? 'N' : 'K');

const markAll = (s: GameState, f: (i: number) => Mark, cells = [...Array(16).keys()]) => cells.reduce((g, i) => setMark(g, i, f(i)), s);

describe('game logic', () => {
  it('starts with exactly two revealed statements', () => {
    const g = createGame(puzzle, 'practice');
    expect(cluesRevealed(g)).toBe(2);
    expect(g.status).toBe('playing');
    expect(g.mistakes).toBe(0);
  });

  it('revealing a statement increments the clue count but never sets identity', () => {
    let g = createGame(puzzle, 'practice');
    const hidden = g.revealed.findIndex((r) => !r);
    g = revealCell(g, hidden);
    expect(cluesRevealed(g)).toBe(3);
    expect(g.marks[hidden]).toBeNull();
    expect(g.confirmed[hidden]).toBe(false);
    expect(revealCell(g, hidden)).toBe(g); // idempotent
  });

  it('checking correct partial markings confirms them without a mistake', () => {
    let g = markAll(createGame(puzzle, 'practice'), truth, [0, 5, 10]);
    g = checkBoard(g, puzzle);
    expect(g.mistakes).toBe(0);
    expect(g.confirmed.filter(Boolean)).toHaveLength(3);
    expect(g.lastCheck?.newlyConfirmed.sort((a, b) => a - b)).toEqual([0, 5, 10]);
    expect(g.status).toBe('playing');
  });

  it('confirmed cells are locked', () => {
    let g = checkBoard(markAll(createGame(puzzle, 'practice'), truth, [0]), puzzle);
    g = setMark(g, 0, wrong(0));
    expect(g.marks[0]).toBe(truth(0));
  });

  it('an incorrect marking costs exactly one mistake per check and is cleared', () => {
    let g = markAll(createGame(puzzle, 'practice'), wrong, [1, 2]);
    g = setMark(g, 3, truth(3));
    g = checkBoard(g, puzzle);
    expect(g.mistakes).toBe(1);
    expect(g.lastCheck?.wrong.sort((a, b) => a - b)).toEqual([1, 2]);
    expect(g.marks[1]).toBeNull();
    expect(g.marks[2]).toBeNull();
    expect(g.confirmed[3]).toBe(true);
  });

  it('unanswered cells are not penalised, and empty checks do nothing', () => {
    const g = createGame(puzzle, 'practice');
    expect(checkBoard(g, puzzle)).toBe(g);
    const g2 = checkBoard(markAll(g, truth, [7]), puzzle);
    expect(g2.mistakes).toBe(0);
  });

  it('victory when all 16 identities are confirmed', () => {
    let g = markAll(createGame(puzzle, 'practice'), truth, [0, 1, 2, 3, 4, 5, 6, 7]);
    g = checkBoard(g, puzzle);
    expect(g.status).toBe('playing');
    g = checkBoard(markAll(g, truth), puzzle);
    expect(g.status).toBe('won');
    expect(computeScore(g, puzzle)).toBeGreaterThan(0);
    // No further changes after the game ends.
    expect(setMark(g, 0, null)).toBe(g);
  });

  it('game over after the third mistake', () => {
    let g = createGame(puzzle, 'practice');
    for (let m = 1; m <= MAX_MISTAKES; m++) {
      g = checkBoard(setMark(g, m, wrong(m)), puzzle);
      expect(g.mistakes).toBe(m);
      expect(g.status).toBe(m < MAX_MISTAKES ? 'playing' : 'lost');
    }
    expect(computeScore(g, puzzle)).toBe(0);
    expect(revealCell(g, 15)).toBe(g);
  });

  it('scoring rewards fewer clues and mistakes', () => {
    const won = (extraClues: number, mistakes: number) => {
      let g = createGame(puzzle, 'practice');
      for (let i = 0, added = 0; i < 16 && added < extraClues; i++) if (!g.revealed[i]) { g = revealCell(g, i); added++; }
      for (let m = 0; m < mistakes; m++) g = checkBoard(setMark(g, m, wrong(m)), puzzle);
      return computeScore(checkBoard(markAll(g, truth), puzzle), puzzle);
    };
    expect(won(0, 0)).toBeGreaterThan(won(14, 0));
    expect(won(0, 0)).toBeGreaterThan(won(0, 2));
  });
});

describe('share text', () => {
  it('is spoiler-free: no statements, no identities', () => {
    let g = createGame(puzzle, 'daily', { dateKey: '2026-12-02', dailyNumber: 2 });
    g = checkBoard(markAll(g, truth), puzzle);
    const text = buildShareText({ ...g, elapsedMs: 272_000 });
    expect(text).toContain('PARADOX GRID #002');
    expect(text).toContain('Solved in 04:32');
    expect(text).toContain('Mistakes: 0/3');
    expect(text).toContain('Clues revealed: 2/16');
    expect(text).not.toMatch(/Knight|Knave|♔|♟/);
    for (const s of puzzle.statements) expect(text).not.toContain(s.text);
    const grid = text.split('\n').slice(1, 5).join('');
    // Grid encodes reveal pattern only.
    expect(grid.replace(/🟨|⬛/gu, '')).toBe('');
  });
});

describe('statistics', () => {
  const rec = (id: string, won: boolean, extra: Partial<GameRecord> = {}): GameRecord => ({
    puzzleId: id, mode: 'practice', difficulty: 'easy', won, timeMs: 60_000, mistakes: won ? 0 : 3, clues: 4, hints: 0, score: 900, finishedAt: 1, ...extra,
  });

  it('tracks played, wins, streaks and averages', () => {
    let s = emptyStatistics();
    s = recordGame(s, rec('a', true));
    s = recordGame(s, rec('b', true, { timeMs: 120_000 }));
    s = recordGame(s, rec('c', false));
    s = recordGame(s, rec('d', true));
    const sum = summarise(s);
    expect(sum.played).toBe(4);
    expect(sum.won).toBe(3);
    expect(sum.winPct).toBe(75);
    expect(sum.currentStreak).toBe(1);
    expect(sum.bestStreak).toBe(2);
    expect(sum.avgTimeMs).toBe(80_000);
    expect(sum.avgMistakes).toBe(0.75);
    expect(sum.avgClues).toBe(4);
  });

  it('records a puzzle only once, and daily history by date', () => {
    let s = emptyStatistics();
    s = recordGame(s, rec('daily-2026-12-02', true, { mode: 'daily', dateKey: '2026-12-02' }));
    s = recordGame(s, rec('daily-2026-12-02', true, { mode: 'daily', dateKey: '2026-12-02', finishedAt: 2 }));
    expect(s.played).toBe(1);
    expect(Object.keys(s.daily)).toEqual(['2026-12-02']);
  });
});
