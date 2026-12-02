import {
  CENTRE,
  CORNERS,
  DIAG_DELTA,
  DIR_DELTA,
  colCells,
  colOf,
  coord,
  diagNeighbours,
  opposite,
  orthNeighbours,
  rowCells,
  rowOf,
  step,
} from './grid';
import type { Atom, Board, Cmp, DiagDir, Dir, GroupKind, Statement, StatementBody } from './types';

/**
 * Formal statement library.
 *
 * Every statement kind has:
 *  - refs():      the cells whose identity it depends on (never out of bounds)
 *  - evaluate():  boolean truth value against a complete board
 *  - text():      first-person English rendering
 *  - difficulty:  rough cognitive cost (1-3)
 */

const role = (knight: boolean, plural = false) => (plural ? (knight ? 'Knights' : 'Knaves') : knight ? 'a Knight' : 'a Knave');
const isK = (b: Board, i: number) => b[i] === 1;

const DIR_WORD: Record<Dir, string> = { up: 'upper', down: 'lower', left: 'left', right: 'right' };
const DIAG_WORD: Record<DiagDir, string> = {
  upleft: 'upper-left',
  upright: 'upper-right',
  downleft: 'lower-left',
  downright: 'lower-right',
};

export function groupCells(group: GroupKind, speaker: number): number[] {
  const r = rowOf(speaker);
  const c = colOf(speaker);
  switch (group) {
    case 'neighbours':
      return orthNeighbours(speaker);
    case 'diagonals':
      return diagNeighbours(speaker);
    case 'corners':
      return CORNERS.filter((x) => x !== speaker);
    case 'centre':
      return CENTRE.filter((x) => x !== speaker);
    case 'left':
      return rowCells(r).filter((x) => colOf(x) < c);
    case 'right':
      return rowCells(r).filter((x) => colOf(x) > c);
    case 'above':
      return colCells(c).filter((x) => rowOf(x) < r);
    case 'below':
      return colCells(c).filter((x) => rowOf(x) > r);
  }
}

const GROUP_PHRASE: Record<GroupKind, string> = {
  neighbours: 'my neighbours',
  diagonals: 'my diagonal neighbours',
  corners: 'the corner characters',
  centre: 'the four centre characters',
  left: 'the characters to my left',
  right: 'the characters to my right',
  above: 'the characters above me',
  below: 'the characters below me',
};

function groupPhrase(group: GroupKind, speaker: number): string {
  if (group === 'corners' && CORNERS.includes(speaker)) return 'the other corner characters';
  if (group === 'centre' && CENTRE.includes(speaker)) return 'the other centre characters';
  return GROUP_PHRASE[group];
}

export function compare(count: number, cmp: Cmp, n: number): boolean {
  if (cmp === 'exactly') return count === n;
  if (cmp === 'atLeast') return count >= n;
  return count <= n;
}

const NUM = ['none', 'one', 'two', 'three', 'four'];

function countText(cmp: Cmp, n: number, knight: boolean, phrase: string, size: number): string {
  const r = role(knight, true);
  if (cmp === 'exactly' && n === 0) return `None of ${phrase} are ${r}.`;
  if (cmp === 'exactly' && n === size && size === 2) return `Both of ${phrase} are ${r}.`;
  if (cmp === 'exactly' && n === size) return `All of ${phrase} are ${r}.`;
  if (cmp === 'atLeast' && n === 1) return `At least one of ${phrase} is ${role(knight)}.`;
  if (cmp === 'atMost' && n === 1) return `At most one of ${phrase} is ${role(knight)}.`;
  const verb = n === 1 ? 'is' : 'are';
  const noun = n === 1 ? role(knight).replace('a ', '') : r;
  const q = cmp === 'exactly' ? 'Exactly' : cmp === 'atLeast' ? 'At least' : 'At most';
  return `${q} ${NUM[n]} of ${phrase} ${verb} ${noun}.`;
}

export const atomTrue = (a: Atom, b: Board) => isK(b, a.cell) === a.knight;
const atomText = (a: Atom) => `${coord(a.cell)} is ${role(a.knight)}`;

type Def<K extends StatementBody['kind']> = {
  difficulty: 1 | 2 | 3;
  refs: (s: Extract<StatementBody, { kind: K }>, speaker: number) => number[];
  evaluate: (s: Extract<StatementBody, { kind: K }>, speaker: number, b: Board) => boolean;
  text: (s: Extract<StatementBody, { kind: K }>, speaker: number) => string;
};

type Registry = { [K in StatementBody['kind']]: Def<K> };

export const STATEMENT_DEFINITIONS: Registry = {
  neighbour_is: {
    difficulty: 1,
    refs: (s, sp) => [step(sp, DIR_DELTA[s.dir])!],
    evaluate: (s, sp, b) => isK(b, step(sp, DIR_DELTA[s.dir])!) === s.knight,
    text: (s) => `My ${DIR_WORD[s.dir]} neighbour is ${role(s.knight)}.`,
  },
  diagonal_is: {
    difficulty: 1,
    refs: (s, sp) => [step(sp, DIAG_DELTA[s.dir])!],
    evaluate: (s, sp, b) => isK(b, step(sp, DIAG_DELTA[s.dir])!) === s.knight,
    text: (s, sp) => `My ${DIAG_WORD[s.dir]} diagonal neighbour (${coord(step(sp, DIAG_DELTA[s.dir])!)}) is ${role(s.knight)}.`,
  },
  opposite_is: {
    difficulty: 1,
    refs: (_s, sp) => [opposite(sp)],
    evaluate: (s, sp, b) => isK(b, opposite(sp)) === s.knight,
    text: (s, sp) => `The character directly opposite me across the board (${coord(opposite(sp))}) is ${role(s.knight)}.`,
  },
  cell_is: {
    difficulty: 1,
    refs: (s) => [s.target],
    evaluate: (s, _sp, b) => isK(b, s.target) === s.knight,
    text: (s) => `${coord(s.target)} is ${role(s.knight)}.`,
  },
  group_count: {
    difficulty: 2,
    refs: (s, sp) => groupCells(s.group, sp),
    evaluate: (s, sp, b) => {
      const cells = groupCells(s.group, sp);
      const count = cells.filter((i) => isK(b, i) === s.knight).length;
      return compare(count, s.cmp, s.n);
    },
    text: (s, sp) => countText(s.cmp, s.n, s.knight, groupPhrase(s.group, sp), groupCells(s.group, sp).length),
  },
  pair_flank: {
    difficulty: 2,
    refs: (s, sp) =>
      s.axis === 'horizontal'
        ? [step(sp, DIR_DELTA.left)!, step(sp, DIR_DELTA.right)!]
        : [step(sp, DIR_DELTA.up)!, step(sp, DIR_DELTA.down)!],
    evaluate: (s, sp, b) => STATEMENT_DEFINITIONS.pair_flank.refs(s, sp).every((i) => isK(b, i) === s.knight),
    text: (s) => `Both my ${s.axis} neighbours are ${role(s.knight, true)}.`,
  },
  line_count: {
    difficulty: 1,
    refs: (s, sp) => (s.line === 'row' ? rowCells(rowOf(sp)) : colCells(colOf(sp))).filter((x) => x !== sp),
    evaluate: (s, sp, b) => {
      const cells = s.line === 'row' ? rowCells(rowOf(sp)) : colCells(colOf(sp));
      return cells.filter((i) => isK(b, i)).length === s.n;
    },
    text: (s) => `My ${s.line === 'row' ? 'row' : 'column'} contains exactly ${NUM[s.n]} Knight${s.n === 1 ? '' : 's'}.`,
  },
  same_as_me: {
    difficulty: 2,
    refs: (s) => [s.target],
    evaluate: (s, sp, b) => (b[sp] === b[s.target]) === s.same,
    text: (s) => (s.same ? `${coord(s.target)} and I are the same kind.` : `${coord(s.target)} and I are different kinds.`),
  },
  pair_relation: {
    difficulty: 2,
    refs: (s) => [s.a, s.b],
    evaluate: (s, _sp, b) => (b[s.a] === b[s.b]) === s.same,
    text: (s) =>
      s.same ? `${coord(s.a)} and ${coord(s.b)} are the same kind.` : `${coord(s.a)} and ${coord(s.b)} are different kinds.`,
  },
  compound: {
    difficulty: 3,
    refs: (s) => [s.a.cell, s.b.cell],
    evaluate: (s, _sp, b) => {
      const x = atomTrue(s.a, b);
      const y = atomTrue(s.b, b);
      switch (s.op) {
        case 'and':
          return x && y;
        case 'or':
          return x || y;
        case 'implies':
          return !x || y;
        case 'neither':
          return !x && !y;
      }
    },
    text: (s) => {
      switch (s.op) {
        case 'and':
          return `${atomText(s.a)} and ${atomText(s.b)}.`;
        case 'or':
          return `${atomText(s.a)} or ${atomText(s.b)} (or both).`;
        case 'implies':
          return `If ${atomText(s.a)}, then ${atomText(s.b)}.`;
        case 'neither':
          return `Neither ${coord(s.a.cell)} nor ${coord(s.b.cell)} is ${role(s.a.knight)}.`;
      }
    },
  },
};

function def(body: StatementBody): Def<StatementBody['kind']> {
  return STATEMENT_DEFINITIONS[body.kind] as unknown as Def<StatementBody['kind']>;
}

/** Truth value of a statement against a complete board. */
export function evaluateStatement(s: Statement, board: Board): boolean {
  return def(s).evaluate(s, s.speaker, board);
}

/** A statement is consistent iff Knight ⇔ statement is true. */
export function isConsistent(s: Statement, board: Board): boolean {
  return evaluateStatement(s, board) === (board[s.speaker] === 1);
}

function bodyKey(b: StatementBody): string {
  switch (b.kind) {
    case 'neighbour_is':
    case 'diagonal_is':
      return `${b.dir}:${b.knight ? 'K' : 'N'}`;
    case 'opposite_is':
      return b.knight ? 'K' : 'N';
    case 'cell_is':
      return `${coord(b.target)}:${b.knight ? 'K' : 'N'}`;
    case 'group_count':
      return `${b.group}:${b.cmp}:${b.n}:${b.knight ? 'K' : 'N'}`;
    case 'pair_flank':
      return `${b.axis}:${b.knight ? 'K' : 'N'}`;
    case 'line_count':
      return `${b.line}:${b.n}`;
    case 'same_as_me':
      return `${coord(b.target)}:${b.same ? 'same' : 'diff'}`;
    case 'pair_relation':
      return `${coord(b.a)}:${coord(b.b)}:${b.same ? 'same' : 'diff'}`;
    case 'compound':
      return `${b.op}:${coord(b.a.cell)}${b.a.knight ? 'K' : 'N'}:${coord(b.b.cell)}${b.b.knight ? 'K' : 'N'}`;
  }
}

/** Build a full Statement (id, text, refs, difficulty) from a typed body. */
export function makeStatement(body: StatementBody, speaker: number): Statement {
  const d = def(body);
  const refs = Array.from(new Set(d.refs(body, speaker))).filter((x) => x !== speaker).sort((a, b) => a - b);
  return {
    ...body,
    speaker,
    id: `${coord(speaker)}:${body.kind}:${bodyKey(body)}`,
    text: d.text(body, speaker),
    refs,
    difficulty: d.difficulty,
  } as Statement;
}

/** Cells involved in the truth condition (speaker plus references). */
export const involvedCells = (s: Statement) => Array.from(new Set([s.speaker, ...s.refs])).sort((a, b) => a - b);
