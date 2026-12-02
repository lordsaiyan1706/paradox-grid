import { findNextStep, isComplete, type DeductionStep } from './deductionEngine';
import { LINES, coord, rowOf, ROW_LABELS } from './grid';
import { bestClueToReveal } from './puzzleValidator';
import type { Knowledge, Puzzle } from './types';

export type HintKind = 'deduction' | 'reveal' | 'complete';

export interface Hint {
  kind: HintKind;
  /** Three progressively more specific messages. */
  levels: [string, string, string];
  /** Cells to highlight at level 2+ (never reveals identities by itself). */
  focus: number[];
  /** The solver step the hint is derived from (deduction hints only). */
  step?: DeductionStep;
  /** Suggested cell to reveal (reveal hints only). */
  revealCell?: number;
}

/** What the player has *confirmed* (checked correct) is the only knowledge hints build on. */
export function confirmedKnowledge(puzzle: Puzzle, confirmed: readonly boolean[]): Knowledge {
  return puzzle.solution.map((v, i) => (confirmed[i] ? v : null));
}

/**
 * Builds a progressive hint from a real solver deduction.
 * - Level 1: general direction (which line / that a statement helps / try a contradiction)
 * - Level 2: points at a specific character
 * - Level 3: the full logical argument, as produced by the deduction engine
 */
export function generateHint(puzzle: Puzzle, revealed: readonly boolean[], confirmed: readonly boolean[]): Hint {
  const k = confirmedKnowledge(puzzle, confirmed);
  if (isComplete(k)) {
    return {
      kind: 'complete',
      levels: ['Every identity is already confirmed.', 'Every identity is already confirmed.', 'Every identity is already confirmed.'],
      focus: [],
    };
  }
  const clues = puzzle.statements.filter((_, i) => revealed[i]);
  const step = findNextStep(k, clues);
  if (step) {
    const target = coord(step.cell);
    if (step.rule === 'line') {
      const line = LINES[step.line!];
      return {
        kind: 'deduction',
        step,
        focus: [step.cell],
        levels: [
          `Look at the Knight count in ${line.label}.`,
          `${line.label[0].toUpperCase() + line.label.slice(1)} decides character ${target}.`,
          step.explanation,
        ],
      };
    }
    if (step.rule === 'clue') {
      const sp = coord(step.speaker!);
      return {
        kind: 'deduction',
        step,
        focus: [step.speaker!, step.cell],
        levels: [
          step.cell === step.speaker
            ? `One of the revealed characters can only be one thing — test both possibilities for each speaker in row ${ROW_LABELS[rowOf(step.speaker!)]}.`
            : `A revealed statement in row ${ROW_LABELS[rowOf(step.speaker!)]} pins down someone it mentions.`,
          `Character ${sp}'s statement is important${step.cell !== step.speaker ? ` — it settles ${target}` : ''}.`,
          step.explanation,
        ],
      };
    }
    const a = step.assumption!;
    return {
      kind: 'deduction',
      step,
      focus: [a.cell],
      levels: [
        `No direct deduction is left — try a proof by contradiction in row ${ROW_LABELS[rowOf(a.cell)]}.`,
        `Ask yourself: what if ${coord(a.cell)} were ${a.value === 1 ? 'a Knight' : 'a Knave'}? Follow the consequences.`,
        step.explanation,
      ],
    };
  }
  const known = confirmed.map((c, i) => (c ? i : -1)).filter((i) => i >= 0);
  const reveal = bestClueToReveal(puzzle.statements, new Set(revealed.map((r, i) => (r ? i : -1)).filter((i) => i >= 0)), k);
  if (reveal === null) {
    return {
      kind: 'complete',
      levels: [
        'Every statement is revealed. Mark the characters you have deduced and check the board.',
        'Mark your deductions and press Check Board — confirmed cells unlock further logic.',
        'Hints build on confirmed cells. Check your current markings to lock in progress.',
      ],
      focus: [],
    };
  }
  return {
    kind: 'reveal',
    revealCell: reveal,
    focus: [reveal],
    levels: [
      known.length
        ? 'The revealed statements and confirmed cells give nothing more. Time to reveal another character.'
        : 'Nothing more follows from the revealed statements alone. Reveal another character (or check deductions you have made).',
      `Revealing ${coord(reveal)}'s statement will move you forward.`,
      `Reveal ${coord(reveal)}. Combined with what is already known, its statement leads to a new deduction. (Hints only use cells confirmed by Check Board.)`,
    ],
  };
}
