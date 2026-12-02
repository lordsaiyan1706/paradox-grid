import { DIAG_DELTA, DIR_DELTA, colOf, rowOf, step } from './grid';
import type { Rng } from './seededRandom';
import { groupCells, isConsistent, makeStatement } from './statementDefinitions';
import type { Board, Cmp, DiagDir, Difficulty, Dir, GroupKind, Statement, StatementBody, StatementKind } from './types';

const DIRS: Dir[] = ['up', 'down', 'left', 'right'];
const DIAGS: DiagDir[] = ['upleft', 'upright', 'downleft', 'downright'];
const GROUPS: GroupKind[] = ['neighbours', 'diagonals', 'corners', 'centre', 'left', 'right', 'above', 'below'];

/** Relative weights for each statement kind by difficulty profile. */
export const KIND_WEIGHTS: Record<Difficulty, Record<StatementKind, number>> = {
  easy: {
    neighbour_is: 6, diagonal_is: 3, opposite_is: 2, cell_is: 4, group_count: 3,
    pair_flank: 2, line_count: 0.4, same_as_me: 1, pair_relation: 1, compound: 0.5,
  },
  medium: {
    neighbour_is: 4, diagonal_is: 2, opposite_is: 1.5, cell_is: 2.5, group_count: 4,
    pair_flank: 2, line_count: 0.2, same_as_me: 1.5, pair_relation: 2.5, compound: 2,
  },
  hard: {
    neighbour_is: 2, diagonal_is: 1.5, opposite_is: 1, cell_is: 1.5, group_count: 4.5,
    pair_flank: 1.5, line_count: 0, same_as_me: 2, pair_relation: 3.5, compound: 4,
  },
};

const otherCell = (rng: Rng, exclude: number[]) => {
  for (;;) {
    const c = rng.int(16);
    if (!exclude.includes(c)) return c;
  }
};

/** Sample random parameters for a statement kind; returns null if the kind cannot apply to this cell. */
export function sampleBody(kind: StatementKind, speaker: number, rng: Rng): StatementBody | null {
  const knight = rng.bool();
  switch (kind) {
    case 'neighbour_is': {
      const dirs = DIRS.filter((d) => step(speaker, DIR_DELTA[d]) !== null);
      return { kind, dir: rng.pick(dirs), knight };
    }
    case 'diagonal_is': {
      const dirs = DIAGS.filter((d) => step(speaker, DIAG_DELTA[d]) !== null);
      return { kind, dir: rng.pick(dirs), knight };
    }
    case 'opposite_is':
      return { kind, knight };
    case 'cell_is':
      return { kind, target: otherCell(rng, [speaker]), knight };
    case 'group_count': {
      const groups = GROUPS.filter((g) => groupCells(g, speaker).length >= 2);
      const group = rng.pick(groups);
      const size = groupCells(group, speaker).length;
      const cmp: Cmp = rng.weighted([
        { item: 'exactly' as Cmp, weight: 3 },
        { item: 'atLeast' as Cmp, weight: 1.5 },
        { item: 'atMost' as Cmp, weight: 1 },
      ]);
      // Exclude trivially-true comparisons (at least 0 / at most size).
      const n = cmp === 'atLeast' ? 1 + rng.int(size) : cmp === 'atMost' ? rng.int(size) : rng.int(size + 1);
      return { kind, group, cmp, n, knight };
    }
    case 'pair_flank': {
      const axes: ('horizontal' | 'vertical')[] = [];
      if (colOf(speaker) > 0 && colOf(speaker) < 3) axes.push('horizontal');
      if (rowOf(speaker) > 0 && rowOf(speaker) < 3) axes.push('vertical');
      if (!axes.length) return null;
      return { kind, axis: rng.pick(axes), knight };
    }
    case 'line_count':
      return { kind, line: rng.bool() ? 'row' : 'col', n: rng.bool(0.7) ? 2 : rng.pick([1, 3]) };
    case 'same_as_me':
      return { kind, target: otherCell(rng, [speaker]), same: rng.bool() };
    case 'pair_relation': {
      const a = otherCell(rng, [speaker]);
      const b = otherCell(rng, [speaker, a]);
      return { kind, a: Math.min(a, b), b: Math.max(a, b), same: rng.bool() };
    }
    case 'compound': {
      const a = otherCell(rng, [speaker]);
      const b = otherCell(rng, [speaker, a]);
      const op = rng.pick(['and', 'or', 'implies', 'neither'] as const);
      const ak = op === 'neither' ? knight : rng.bool();
      const bk = op === 'neither' ? knight : rng.bool();
      return { kind, op, a: { cell: a, knight: ak }, b: { cell: b, knight: bk } };
    }
  }
}

/**
 * Generate one statement for `speaker` that is consistent with the hidden board
 * (true if the speaker is a Knight, false if a Knave).
 */
export function generateStatementFor(
  board: Board,
  speaker: number,
  rng: Rng,
  difficulty: Difficulty,
  avoidIds: Set<string> = new Set(),
): Statement {
  const weights = KIND_WEIGHTS[difficulty];
  const kinds = (Object.keys(weights) as StatementKind[]).filter((k) => weights[k] > 0);
  for (let attempt = 0; attempt < 200; attempt++) {
    const kind = rng.weighted(kinds.map((k) => ({ item: k, weight: weights[k] })));
    const body = sampleBody(kind, speaker, rng);
    if (!body) continue;
    const st = makeStatement(body, speaker);
    if (!isConsistent(st, board) || avoidIds.has(st.id)) continue;
    // The tautology "my row has two Knights" is only allowed in easy puzzles.
    if (st.kind === 'line_count' && difficulty !== 'easy') continue;
    return st;
  }
  // Guaranteed fallback: a direct statement about the right neighbour (or left at the edge).
  const dir: Dir = colOf(speaker) < 3 ? 'right' : 'left';
  const n = step(speaker, DIR_DELTA[dir])!;
  const truth = board[n] === 1;
  return makeStatement({ kind: 'neighbour_is', dir, knight: board[speaker] === 1 ? truth : !truth }, speaker);
}

export function generateStatements(board: Board, rng: Rng, difficulty: Difficulty): Statement[] {
  const ids = new Set<string>();
  const out: Statement[] = [];
  for (let i = 0; i < 16; i++) {
    const s = generateStatementFor(board, i, rng, difficulty, ids);
    ids.add(s.id);
    out.push(s);
  }
  return out;
}

