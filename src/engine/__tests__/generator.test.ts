import { describe, expect, it } from 'vitest';
import { dailySeed, getDailyPuzzle } from '../dailyPuzzle';
import { FALLBACK_PUZZLES } from '../fallbackPuzzles';
import { generatePuzzle } from '../puzzleGenerator';
import { validatePuzzle } from '../puzzleValidator';
import { dailyDifficulty, dailyNumber, localDateKey } from '../../utils/dateUtils';

describe('puzzle generator', () => {
  it('is deterministic for a given seed and difficulty', () => {
    const a = generatePuzzle(4242, { difficulty: 'medium' });
    const b = generatePuzzle(4242, { difficulty: 'medium' });
    expect(a).toEqual(b);
    const c = generatePuzzle(4243, { difficulty: 'medium' });
    expect(c.solution.join() + c.statements.map((s) => s.id).join()).not.toBe(a.solution.join() + a.statements.map((s) => s.id).join());
  });

  it('produces valid puzzles with two distinct initial clues', () => {
    for (let seed = 1; seed <= 15; seed++) {
      const p = generatePuzzle(seed, { difficulty: 'easy' });
      expect(validatePuzzle(p)).toMatchObject({ valid: true, solutionCount: 1, deducible: true });
      expect(p.initialRevealed).toHaveLength(2);
      expect(p.par).toBeGreaterThanOrEqual(2);
      expect(p.par).toBeLessThanOrEqual(16);
    }
  });

  it('targets the requested difficulty band', () => {
    const bands = { easy: 0, medium: 0, hard: 0 };
    for (let seed = 1; seed <= 10; seed++) {
      for (const d of ['easy', 'medium', 'hard'] as const) {
        if (generatePuzzle(seed, { difficulty: d }).difficulty === d) bands[d]++;
      }
    }
    expect(bands.easy).toBeGreaterThanOrEqual(9);
    expect(bands.medium).toBeGreaterThanOrEqual(9);
    expect(bands.hard).toBeGreaterThanOrEqual(8);
  });

  it('every fallback puzzle is verified', () => {
    expect(FALLBACK_PUZZLES.length).toBeGreaterThanOrEqual(24);
    for (const p of FALLBACK_PUZZLES) expect(validatePuzzle(p).valid).toBe(true);
  });

  it('uses a verified fallback when generation is impossible within budget', () => {
    const p = generatePuzzle(1, { difficulty: 'hard', maxAttempts: 0 });
    expect(p.id.startsWith('fallback-')).toBe(true);
    expect(validatePuzzle(p).valid).toBe(true);
  });
});

describe('daily challenge', () => {
  it('same date → same puzzle (seeded only by the date)', () => {
    const a = getDailyPuzzle('2026-12-02');
    const b = getDailyPuzzle('2026-12-02');
    expect(a).toEqual(b);
    expect(a.id).toBe('daily-2026-12-02');
    expect(dailySeed('2026-12-02')).toBe(dailySeed('2026-12-02'));
  });

  it('different dates → different puzzles', () => {
    const a = getDailyPuzzle('2026-12-02');
    const b = getDailyPuzzle('2026-12-03');
    expect(a.solution.join() + a.statements[0].id).not.toBe(b.solution.join() + b.statements[0].id);
  });

  it('daily puzzles for a month are all valid', () => {
    for (let d = 1; d <= 31; d++) {
      const key = `2027-01-${String(d).padStart(2, '0')}`;
      const p = getDailyPuzzle(key);
      expect(validatePuzzle(p).valid).toBe(true);
      expect(p.difficulty).toBe(dailyDifficulty(key));
    }
  });

  it('date helpers', () => {
    expect(dailyNumber('2026-12-01')).toBe(1);
    expect(dailyNumber('2026-12-02')).toBe(2);
    expect(dailyNumber('2027-01-01')).toBe(32);
    expect(localDateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});
