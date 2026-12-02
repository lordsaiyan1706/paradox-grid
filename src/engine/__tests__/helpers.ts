import { parseCoord } from '../grid';
import { makeStatement } from '../statementDefinitions';
import type { Board, StatementBody } from '../types';

/** Parse a board from 4 strings like "KNKN" (K = Knight, N = Knave). */
export function board(...rows: string[]): Board {
  return rows.join('').split('').map((c) => (c === 'K' ? 1 : 0));
}

export const at = parseCoord;
export const st = (speaker: string, body: StatementBody) => makeStatement(body, parseCoord(speaker));

/**
 * A fixed reference board:
 *     1 2 3 4
 *  A  K K N N
 *  B  N N K K
 *  C  K N K N
 *  D  N K N K
 */
export const REF = board('KKNN', 'NNKK', 'KNKN', 'NKNK');
