/** 1 = Knight (truth-teller), 0 = Knave (liar). Index = row * 4 + col. */
export type Bit = 0 | 1;
export type Board = Bit[];
/** Partial knowledge: null = unknown. */
export type Knowledge = (Bit | null)[];

export const SIZE = 4;
export const CELLS = SIZE * SIZE;

export type Difficulty = 'easy' | 'medium' | 'hard';

export type Dir = 'up' | 'down' | 'left' | 'right';
export type DiagDir = 'upleft' | 'upright' | 'downleft' | 'downright';
export type Cmp = 'exactly' | 'atLeast' | 'atMost';
export type GroupKind = 'neighbours' | 'diagonals' | 'corners' | 'centre' | 'left' | 'right' | 'above' | 'below';

/** A single "cell X is a Knight/Knave" proposition. */
export interface Atom {
  cell: number;
  knight: boolean;
}

/**
 * Typed statement definitions. Every statement is plain data (JSON-serialisable)
 * and is interpreted by the evaluator registry in statementDefinitions.ts.
 */
export type StatementBody =
  | { kind: 'neighbour_is'; dir: Dir; knight: boolean }
  | { kind: 'diagonal_is'; dir: DiagDir; knight: boolean }
  | { kind: 'opposite_is'; knight: boolean }
  | { kind: 'cell_is'; target: number; knight: boolean }
  | { kind: 'group_count'; group: GroupKind; cmp: Cmp; n: number; knight: boolean }
  | { kind: 'pair_flank'; axis: 'horizontal' | 'vertical'; knight: boolean }
  | { kind: 'line_count'; line: 'row' | 'col'; n: number }
  | { kind: 'same_as_me'; target: number; same: boolean }
  | { kind: 'pair_relation'; a: number; b: number; same: boolean }
  | { kind: 'compound'; op: 'and' | 'or' | 'implies' | 'neither'; a: Atom; b: Atom };

export type StatementKind = StatementBody['kind'];

export type Statement = StatementBody & {
  /** Unique id, e.g. "B2:neighbour_is:right:K". */
  id: string;
  /** Index of the character making the statement. */
  speaker: number;
  /** Human-readable text, first person. */
  text: string;
  /** Cells (other than the speaker) whose identities the statement depends on. */
  refs: number[];
  /** 1 = straightforward, 2 = needs counting/relations, 3 = compound logic. */
  difficulty: 1 | 2 | 3;
};

export interface Puzzle {
  id: string;
  seed: number;
  difficulty: Difficulty;
  solution: Board;
  statements: Statement[];
  initialRevealed: number[];
  /** Clues a careful solver needs revealed (greedy simulation), used for scoring. */
  par: number;
  /** Number of proof-by-contradiction steps in the reference solve. */
  contradictionSteps: number;
}
