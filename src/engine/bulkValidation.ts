import { generatePuzzle, type GenerateStats } from './puzzleGenerator';
import { validatePuzzle } from './puzzleValidator';
import type { Difficulty } from './types';

export interface BulkReport {
  total: number;
  generated: number;
  generationSuccessRate: number;
  uniqueRate: number;
  deducibleRate: number;
  fullyValidRate: number;
  avgGenerationMs: number;
  maxGenerationMs: number;
  avgAttempts: number;
  fallbacksUsed: number;
  byDifficulty: Record<Difficulty, { requested: number; matched: number; avgPar: number }>;
  failures: string[];
}

/**
 * Generates `total` puzzles (fallbacks disabled, so failures are counted honestly)
 * and independently re-validates each one with the exact solver and deduction engine.
 */
export function runBulkValidation(total: number, seedBase = 1): BulkReport {
  const diffs: Difficulty[] = ['easy', 'medium', 'hard'];
  const byDifficulty = Object.fromEntries(diffs.map((d) => [d, { requested: 0, matched: 0, avgPar: 0 }])) as BulkReport['byDifficulty'];
  let generated = 0;
  let unique = 0;
  let deducible = 0;
  let valid = 0;
  let totalMs = 0;
  let maxMs = 0;
  let attempts = 0;
  const failures: string[] = [];

  for (let n = 0; n < total; n++) {
    const d = diffs[n % 3];
    const seed = (seedBase + n * 2654435761) >>> 0;
    byDifficulty[d].requested++;
    const stats: GenerateStats = { attempts: 0, usedFallback: false };
    const t0 = performance.now();
    let p;
    try {
      p = generatePuzzle(seed, { difficulty: d, allowFallback: false }, stats);
    } catch (e) {
      failures.push(`seed ${seed} (${d}): ${(e as Error).message}`);
      continue;
    }
    const ms = performance.now() - t0;
    totalMs += ms;
    maxMs = Math.max(maxMs, ms);
    attempts += stats.attempts;
    generated++;
    if (p.difficulty === d) byDifficulty[d].matched++;
    byDifficulty[d].avgPar += p.par;
    const r = validatePuzzle(p);
    if (r.solutionCount === 1) unique++;
    if (r.deducible) deducible++;
    if (r.valid) valid++;
    else failures.push(`seed ${seed} (${d}): ${r.errors.join('; ')}`);
  }
  for (const d of diffs) byDifficulty[d].avgPar = byDifficulty[d].avgPar / Math.max(1, byDifficulty[d].requested);
  return {
    total,
    generated,
    generationSuccessRate: generated / total,
    uniqueRate: unique / Math.max(1, generated),
    deducibleRate: deducible / Math.max(1, generated),
    fullyValidRate: valid / Math.max(1, generated),
    avgGenerationMs: totalMs / Math.max(1, generated),
    maxGenerationMs: maxMs,
    avgAttempts: attempts / Math.max(1, generated),
    fallbacksUsed: 0,
    byDifficulty,
    failures,
  };
}

export function formatReport(r: BulkReport): string {
  const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
  return [
    `Puzzles requested:        ${r.total}`,
    `Generation success rate:  ${pct(r.generationSuccessRate)} (${r.generated}/${r.total}, fallbacks disabled)`,
    `Unique solution:          ${pct(r.uniqueRate)}`,
    `Deduction-solvable:       ${pct(r.deducibleRate)}`,
    `Fully valid:              ${pct(r.fullyValidRate)}`,
    `Avg generation time:      ${r.avgGenerationMs.toFixed(1)} ms (max ${r.maxGenerationMs.toFixed(0)} ms, avg ${r.avgAttempts.toFixed(2)} boards tried)`,
    ...Object.entries(r.byDifficulty).map(
      ([d, x]) => `  ${d.padEnd(7)} matched band ${x.matched}/${x.requested}, avg par ${x.avgPar.toFixed(2)} clues`,
    ),
    r.failures.length ? `Failures:\n  ${r.failures.join('\n  ')}` : 'Failures:                 none',
  ].join('\n');
}
