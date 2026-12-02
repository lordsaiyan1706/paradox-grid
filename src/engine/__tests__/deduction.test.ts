import { describe, expect, it } from 'vitest';
import { deduce, emptyKnowledge, findContradictionStep, findLineStep, findNextStep, propagate } from '../deductionEngine';
import { generateHint } from '../hintGenerator';
import { generatePuzzle } from '../puzzleGenerator';
import { simulateSolve } from '../puzzleValidator';
import type { Knowledge } from '../types';
import { at, st } from './helpers';

describe('deduction engine', () => {
  it('line rule: two Knights in a row force the rest to be Knaves', () => {
    const k: Knowledge = emptyKnowledge();
    k[at('B1')] = 1;
    k[at('B3')] = 1;
    const s = findLineStep(k)!;
    expect(s.rule).toBe('line');
    expect([at('B2'), at('B4')]).toContain(s.cell);
    expect(s.value).toBe(0);
    expect(s.explanation).toMatch(/row B already has two Knights/i);
  });

  it('clue rule: a Knight-only tautology identifies its speaker', () => {
    const clue = st('C2', { kind: 'line_count', line: 'row', n: 2 });
    const step = findNextStep(emptyKnowledge(), [clue])!;
    expect(step.rule).toBe('clue');
    expect(step.cell).toBe(at('C2'));
    expect(step.value).toBe(1);
  });

  it('clue rule: "X and I are the same kind" makes X a Knight whatever the speaker is', () => {
    const clue = st('A1', { kind: 'same_as_me', target: at('D4'), same: true });
    const step = findNextStep(emptyKnowledge(), [clue])!;
    expect(step.cell).toBe(at('D4'));
    expect(step.value).toBe(1);
    expect(step.explanation).toMatch(/Either way/);
  });

  it('clue rule with a known speaker reads the statement directly', () => {
    const k = emptyKnowledge();
    k[at('A1')] = 0; // Knave: statement is false
    const clue = st('A1', { kind: 'neighbour_is', dir: 'right', knight: true });
    const step = findNextStep(k, [clue])!;
    expect(step.cell).toBe(at('A2'));
    expect(step.value).toBe(0);
  });

  it('contradiction rule finds forced cells that single clues cannot', () => {
    // Every generated puzzle that needed a contradiction must produce sound ones.
    for (let seed = 1; seed < 15; seed++) {
      const p = generatePuzzle(seed, { difficulty: 'hard', allowFallback: false });
      const res = deduce(emptyKnowledge(), p.statements);
      for (const step of res.steps) expect(step.value).toBe(p.solution[step.cell]);
      if (res.contradictionSteps > 0) {
        const c = res.steps.find((s) => s.rule === 'contradiction')!;
        expect(c.assumption!.value).not.toBe(p.solution[c.cell]);
        expect(c.explanation).toMatch(/^Suppose/);
      }
    }
  });

  it('propagation from a wrong assumption reaches a contradiction', () => {
    const p = generatePuzzle(5, { difficulty: 'medium', allowFallback: false });
    const k = emptyKnowledge();
    // Assume every cell is the opposite of the truth one at a time; with all clues at least one must clash.
    let clashes = 0;
    for (let i = 0; i < 16; i++) {
      const t = [...k];
      t[i] = (1 - p.solution[i]) as 0 | 1;
      if (propagate(t, p.statements).contradiction) clashes++;
    }
    expect(clashes).toBeGreaterThan(0);
  });

  it('is sound: every deduction on generated puzzles matches the hidden solution', () => {
    for (let seed = 100; seed < 130; seed++) {
      for (const d of ['easy', 'medium', 'hard'] as const) {
        const p = generatePuzzle(seed, { difficulty: d, allowFallback: false });
        const res = deduce(emptyKnowledge(), p.statements);
        expect(res.solved).toBe(true);
        expect(res.knowledge).toEqual(p.solution);
      }
    }
  });

  it('returns null rather than guessing when stuck', () => {
    expect(findNextStep(emptyKnowledge(), [])).toBeNull();
    expect(findContradictionStep(emptyKnowledge(), [])).toBeNull();
  });

  it('simulated player solves every generated puzzle without guessing', () => {
    for (let seed = 200; seed < 220; seed++) {
      const p = generatePuzzle(seed, { difficulty: 'medium', allowFallback: false });
      const sim = simulateSolve(p.statements, p.initialRevealed);
      expect(sim.solved).toBe(true);
      expect(sim.cluesUsed).toBe(p.par);
    }
  });
});

describe('hint generator', () => {
  it('hints are derived from real solver steps and point at the true value', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const p = generatePuzzle(seed, { difficulty: (['easy', 'medium', 'hard'] as const)[seed % 3], allowFallback: false });
      const revealed = new Array(16).fill(false);
      p.initialRevealed.forEach((i) => (revealed[i] = true));
      const confirmed = new Array(16).fill(false);
      // Walk the whole game using only hints: follow deduction hints, reveal when told to.
      for (let guard = 0; guard < 60 && !confirmed.every(Boolean); guard++) {
        const h = generateHint(p, revealed, confirmed);
        expect(h.levels).toHaveLength(3);
        h.levels.forEach((l) => expect(l.length).toBeGreaterThan(10));
        if (h.kind === 'deduction') {
          const step = h.step!;
          expect(step.value).toBe(p.solution[step.cell]);
          expect(h.levels[2]).toBe(step.explanation);
          expect(confirmed[step.cell]).toBe(false);
          confirmed[step.cell] = true;
        } else if (h.kind === 'reveal') {
          expect(revealed[h.revealCell!]).toBe(false);
          revealed[h.revealCell!] = true;
        } else {
          break;
        }
      }
      expect(confirmed.every(Boolean)).toBe(true);
    }
  });

  it('hints never mention identities at level 1 for clue deductions', () => {
    const p = generatePuzzle(9, { difficulty: 'easy', allowFallback: false });
    const revealed = new Array(16).fill(false);
    p.initialRevealed.forEach((i) => (revealed[i] = true));
    const h = generateHint(p, revealed, new Array(16).fill(false));
    if (h.kind === 'deduction' && h.step!.rule !== 'contradiction') {
      expect(h.levels[0]).not.toMatch(/is a (Knight|Knave)/);
    }
  });

  it('reports completion when everything is confirmed', () => {
    const p = generatePuzzle(3, { difficulty: 'easy', allowFallback: false });
    const h = generateHint(p, new Array(16).fill(true), new Array(16).fill(true));
    expect(h.kind).toBe('complete');
  });
});
