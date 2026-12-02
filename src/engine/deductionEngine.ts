import { LINES, LINES_OF_CELL, coord, type Line } from './grid';
import { evaluateStatement, involvedCells } from './statementDefinitions';
import { CELLS, type Bit, type Board, type Knowledge, type Statement } from './types';

/**
 * Human-style deduction engine.
 *
 * Supported reasoning rules, in increasing order of difficulty:
 *  - line:          a row/column already holding two Knights (or two Knaves) fixes its other cells
 *  - clue:          exhaustive case analysis of ONE revealed statement together with the speaker's
 *                   nature, current knowledge and row/column capacity
 *  - contradiction: assume one cell's identity, propagate with the two rules above, and reject the
 *                   assumption if it leads to a contradiction (one level deep, no nesting)
 *
 * All rules are sound, so anything the engine derives is forced by the puzzle.
 * If the engine can fill the board, the puzzle is solvable without guessing.
 */

export type Rule = 'line' | 'clue' | 'contradiction';

export interface Contradiction {
  kind: 'line' | 'clue';
  line?: number;
  speaker?: number;
  text: string;
}

export interface DeductionStep {
  cell: number;
  value: Bit;
  rule: Rule;
  /** Index into LINES for 'line' rule. */
  line?: number;
  /** Speaker of the statement used for 'clue' rule. */
  speaker?: number;
  /** For 'contradiction': the rejected assumption, the forced chain and the clash. */
  assumption?: { cell: number; value: Bit };
  chain?: DeductionStep[];
  contradiction?: Contradiction;
  explanation: string;
}

const name = (v: Bit) => (v === 1 ? 'Knight' : 'Knave');
const aName = (v: Bit) => (v === 1 ? 'a Knight' : 'a Knave');
const plural = (v: Bit) => (v === 1 ? 'Knights' : 'Knaves');
const quote = (s: Statement) => `“${s.text}”`;

export function emptyKnowledge(): Knowledge {
  return new Array(CELLS).fill(null);
}

export const isComplete = (k: Knowledge) => k.every((x) => x !== null);

function lineCounts(k: Knowledge, line: Line) {
  let K = 0;
  let N = 0;
  for (const c of line.cells) {
    if (k[c] === 1) K++;
    else if (k[c] === 0) N++;
  }
  return { K, N };
}

/** Detects a row/column holding more than two Knights or two Knaves. */
export function lineContradiction(k: Knowledge): Contradiction | null {
  for (let li = 0; li < LINES.length; li++) {
    const { K, N } = lineCounts(k, LINES[li]);
    if (K > 2) return { kind: 'line', line: li, text: `${LINES[li].label} would contain three Knights` };
    if (N > 2) return { kind: 'line', line: li, text: `${LINES[li].label} would contain three Knaves` };
  }
  return null;
}

/** Rule 1: line counting. */
export function findLineStep(k: Knowledge): DeductionStep | null {
  for (let li = 0; li < LINES.length; li++) {
    const line = LINES[li];
    const { K, N } = lineCounts(k, line);
    const unknown = line.cells.filter((c) => k[c] === null);
    if (!unknown.length) continue;
    let value: Bit | null = null;
    if (K === 2) value = 0;
    else if (N === 2) value = 1;
    if (value === null) continue;
    const full = (value === 0 ? 1 : 0) as Bit;
    const holders = line.cells.filter((c) => k[c] === full).map(coord).join(' and ');
    const cell = unknown[0];
    return {
      cell,
      value,
      rule: 'line',
      line: li,
      explanation: `${capital(line.label)} already has two ${plural(full)} (${holders}), so ${coord(cell)} must be ${aName(value)}.`,
    };
  }
  return null;
}

const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Does a partial assignment keep every touched line within capacity (≤2 Knights, ≤2 Knaves)? */
function linesFeasible(k: Knowledge, cells: number[]): boolean {
  const seen = new Set<number>();
  for (const c of cells) for (const li of LINES_OF_CELL[c]) seen.add(li);
  for (const li of seen) {
    const { K, N } = lineCounts(k, LINES[li]);
    if (K > 2 || N > 2) return false;
  }
  return true;
}

interface ClueAnalysis {
  /** Consistent local assignments of the unknown involved cells. */
  models: Bit[][];
  unknown: number[];
}

function analyseClue(k: Knowledge, s: Statement): ClueAnalysis {
  const cells = involvedCells(s);
  const unknown = cells.filter((c) => k[c] === null);
  const models: Bit[][] = [];
  const work = [...k];
  const board = work.map((x) => (x === null ? 0 : x)) as Board;
  for (let m = 0; m < 1 << unknown.length; m++) {
    const assign = unknown.map((_, j) => ((m >> j) & 1) as Bit);
    unknown.forEach((c, j) => {
      work[c] = assign[j];
      board[c] = assign[j];
    });
    if (!linesFeasible(work, unknown)) continue;
    if (evaluateStatement(s, board) === (board[s.speaker] === 1)) models.push(assign);
  }
  unknown.forEach((c) => (work[c] = null));
  return { models, unknown };
}

function knownFacts(k: Knowledge, s: Statement, exclude: number[]): string {
  const facts = involvedCells(s)
    .filter((c) => k[c] !== null && !exclude.includes(c))
    .map((c) => `${coord(c)} is ${aName(k[c] as Bit)}`);
  return facts.length ? ` (given that ${facts.join(', ')})` : '';
}

/**
 * Why can the speaker not have identity `v`? Either the statement can't take the
 * required truth value at all, or every way of making it so overfills a row/column.
 */
function speakerImpossibleReason(k: Knowledge, s: Statement, v: Bit): string {
  const work = [...k];
  work[s.speaker] = v;
  const unknown = involvedCells(s).filter((c) => work[c] === null);
  const board = work.map((x) => (x === null ? 0 : x)) as Board;
  for (let m = 0; m < 1 << unknown.length; m++) {
    unknown.forEach((c, j) => {
      const b = ((m >> j) & 1) as Bit;
      work[c] = b;
      board[c] = b;
    });
    if (evaluateStatement(s, board) !== (v === 1)) continue;
    const clash = lineContradiction(work);
    if (clash) return `, and that would mean ${clash.text}`;
  }
  return ', which cannot happen';
}

function clueStepExplanation(k: Knowledge, s: Statement, cell: number, value: Bit, analysis: ClueAnalysis): string {
  const sp = coord(s.speaker);
  if (cell === s.speaker) {
    const other = (1 - value) as Bit;
    const need = other === 1 ? 'true' : 'false';
    return `If ${sp} were ${aName(other)}, their statement ${quote(s)} would have to be ${need}${knownFacts(k, s, [s.speaker])}${speakerImpossibleReason(k, s, other)}. So ${sp} is ${aName(value)}.`;
  }
  const speakerKnown = k[s.speaker];
  if (speakerKnown !== null) {
    const tf = speakerKnown === 1 ? 'true' : 'false';
    return `${sp} is ${aName(speakerKnown)}, so their statement ${quote(s)} is ${tf}${knownFacts(k, s, [s.speaker, cell])}. The only way for that to hold is for ${coord(cell)} to be ${aName(value)}.`;
  }
  // Speaker unknown: both cases (or the only remaining case) force the cell.
  const spIdx = analysis.unknown.indexOf(s.speaker);
  const speakerValues = new Set(analysis.models.map((m) => m[spIdx]));
  if (speakerValues.size === 2) {
    return `Consider both possibilities for ${sp}. If ${sp} is a Knight, ${quote(s)} is true; if ${sp} is a Knave, it is false${knownFacts(k, s, [s.speaker, cell])}. Either way, ${coord(cell)} must be ${aName(value)}.`;
  }
  return `Working through ${sp}'s statement ${quote(s)}${knownFacts(k, s, [s.speaker, cell])}, every consistent case has ${coord(cell)} as ${aName(value)}.`;
}

/** Rule 2: single-clue case analysis. Speaker deductions are preferred (they read more naturally). */
export function findClueStep(k: Knowledge, clues: readonly Statement[]): DeductionStep | Contradiction | null {
  let fallback: DeductionStep | null = null;
  for (const s of clues) {
    const analysis = analyseClue(k, s);
    if (!analysis.unknown.length) {
      if (!analysis.models.length)
        return { kind: 'clue', speaker: s.speaker, text: `${coord(s.speaker)}'s statement would clash with their own nature` };
      continue;
    }
    if (!analysis.models.length)
      return { kind: 'clue', speaker: s.speaker, text: `no identity for ${coord(s.speaker)} would fit their statement` };
    for (let j = 0; j < analysis.unknown.length; j++) {
      const v = analysis.models[0][j];
      if (analysis.models.every((m) => m[j] === v)) {
        const cell = analysis.unknown[j];
        const step: DeductionStep = {
          cell,
          value: v,
          rule: 'clue',
          speaker: s.speaker,
          explanation: clueStepExplanation(k, s, cell, v, analysis),
        };
        if (cell === s.speaker) return step;
        if (!fallback) fallback = step;
      }
    }
  }
  return fallback;
}

const isContradiction = (x: DeductionStep | Contradiction | null): x is Contradiction =>
  x !== null && (x as Contradiction).kind !== undefined && (x as DeductionStep).rule === undefined;

/** Applies line + clue rules to a fixpoint. Returns the chain or the contradiction reached. */
export function propagate(
  start: Knowledge,
  clues: readonly Statement[],
): { knowledge: Knowledge; steps: DeductionStep[]; contradiction: Contradiction | null } {
  const k = [...start];
  const steps: DeductionStep[] = [];
  for (;;) {
    const lc = lineContradiction(k);
    if (lc) return { knowledge: k, steps, contradiction: lc };
    const next = findLineStep(k) ?? findClueStep(k, clues);
    if (!next) return { knowledge: k, steps, contradiction: null };
    if (isContradiction(next)) return { knowledge: k, steps, contradiction: next };
    k[next.cell] = next.value;
    steps.push(next);
  }
}

function shortReason(s: DeductionStep): string {
  if (s.rule === 'line') return `${coord(s.cell)} would be ${aName(s.value)} (${LINES[s.line!].label} count)`;
  return `${coord(s.cell)} would be ${aName(s.value)} (from ${coord(s.speaker!)}'s statement)`;
}

/** Rule 3: one-level proof by contradiction. Picks the assumption with the shortest refutation. */
export function findContradictionStep(k: Knowledge, clues: readonly Statement[]): DeductionStep | null {
  let best: DeductionStep | null = null;
  for (let cell = 0; cell < CELLS; cell++) {
    if (k[cell] !== null) continue;
    for (const assumed of [1, 0] as Bit[]) {
      const trial = [...k];
      trial[cell] = assumed;
      const res = propagate(trial, clues);
      if (!res.contradiction) continue;
      if (best && best.chain!.length <= res.steps.length) continue;
      const value = (1 - assumed) as Bit;
      const chainText = res.steps.length ? ` Then ${res.steps.map(shortReason).join('; ')}.` : '';
      best = {
        cell,
        value,
        rule: 'contradiction',
        assumption: { cell, value: assumed },
        chain: res.steps,
        contradiction: res.contradiction,
        explanation: `Suppose ${coord(cell)} were ${aName(assumed)}.${chainText} But then ${res.contradiction.text}. That is impossible, so ${coord(cell)} must be ${aName(value)}.`,
      };
    }
  }
  return best;
}

/** The single easiest next deduction, or null if stuck. */
export function findNextStep(
  k: Knowledge,
  clues: readonly Statement[],
  opts: { allowContradiction?: boolean } = {},
): DeductionStep | null {
  const line = findLineStep(k);
  if (line) return line;
  const clue = findClueStep(k, clues);
  if (clue && !isContradiction(clue)) return clue;
  if (clue) return null; // knowledge is already inconsistent
  return opts.allowContradiction === false ? null : findContradictionStep(k, clues);
}

export interface DeductionResult {
  knowledge: Knowledge;
  steps: DeductionStep[];
  solved: boolean;
  contradictionSteps: number;
}

/** Run the engine to a fixpoint from the given knowledge. */
export function deduce(
  start: Knowledge,
  clues: readonly Statement[],
  opts: { allowContradiction?: boolean } = {},
): DeductionResult {
  const k = [...start];
  const steps: DeductionStep[] = [];
  let contradictionSteps = 0;
  for (;;) {
    const s = findNextStep(k, clues, opts);
    if (!s) break;
    k[s.cell] = s.value;
    steps.push(s);
    if (s.rule === 'contradiction') contradictionSteps++;
  }
  return { knowledge: k, steps, solved: isComplete(k), contradictionSteps };
}

export const describeValue = name;
