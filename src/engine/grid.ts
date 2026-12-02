import { SIZE, type DiagDir, type Dir } from './types';

export const ROW_LABELS = ['A', 'B', 'C', 'D'];

export const rowOf = (i: number) => Math.floor(i / SIZE);
export const colOf = (i: number) => i % SIZE;
export const idx = (r: number, c: number) => r * SIZE + c;
export const inBounds = (r: number, c: number) => r >= 0 && r < SIZE && c >= 0 && c < SIZE;

/** "A1" = top-left. Rows are letters (top→bottom), columns numbers (left→right). */
export const coord = (i: number) => `${ROW_LABELS[rowOf(i)]}${colOf(i) + 1}`;
export const parseCoord = (s: string) => idx(ROW_LABELS.indexOf(s[0]), Number(s[1]) - 1);

export const DIR_DELTA: Record<Dir, [number, number]> = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
export const DIAG_DELTA: Record<DiagDir, [number, number]> = {
  upleft: [-1, -1],
  upright: [-1, 1],
  downleft: [1, -1],
  downright: [1, 1],
};

export function step(i: number, [dr, dc]: [number, number]): number | null {
  const r = rowOf(i) + dr;
  const c = colOf(i) + dc;
  return inBounds(r, c) ? idx(r, c) : null;
}

const present = (xs: (number | null)[]) => (xs.filter((x) => x !== null) as number[]).sort((a, b) => a - b);

export const orthNeighbours = (i: number) => present(Object.values(DIR_DELTA).map((d) => step(i, d)));
export const diagNeighbours = (i: number) => present(Object.values(DIAG_DELTA).map((d) => step(i, d)));

export const rowCells = (r: number) => [0, 1, 2, 3].map((c) => idx(r, c));
export const colCells = (c: number) => [0, 1, 2, 3].map((r) => idx(r, c));
export const opposite = (i: number) => idx(SIZE - 1 - rowOf(i), SIZE - 1 - colOf(i));

export const CORNERS = [0, 3, 12, 15];
export const CENTRE = [5, 6, 9, 10];

export interface Line {
  type: 'row' | 'col';
  index: number;
  cells: number[];
  label: string;
}
export const LINES: Line[] = [
  ...[0, 1, 2, 3].map((r) => ({ type: 'row' as const, index: r, cells: rowCells(r), label: `row ${ROW_LABELS[r]}` })),
  ...[0, 1, 2, 3].map((c) => ({ type: 'col' as const, index: c, cells: colCells(c), label: `column ${c + 1}` })),
];
/** For each cell, the indices (into LINES) of its row and column. */
export const LINES_OF_CELL: number[][] = Array.from({ length: 16 }, (_, i) => [rowOf(i), 4 + colOf(i)]);
