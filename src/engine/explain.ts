import { coord } from './grid';
import { evaluateStatement } from './statementDefinitions';
import type { Board, Statement } from './types';

export interface StatementExplanation {
  speaker: number;
  speakerIsKnight: boolean;
  statementTrue: boolean;
  text: string;
}

/** Post-game explanation of why each statement fits its speaker. */
export function explainStatement(s: Statement, solution: Board): StatementExplanation {
  const truth = evaluateStatement(s, solution);
  const knight = solution[s.speaker] === 1;
  const facts = s.refs.map((r) => `${coord(r)} is ${solution[r] === 1 ? 'a Knight' : 'a Knave'}`);
  const factText = facts.length ? ` In fact, ${facts.join(', ')}.` : '';
  const text = `${coord(s.speaker)} is ${knight ? 'a Knight' : 'a Knave'}, and the statement is ${truth ? 'TRUE' : 'FALSE'}.${factText} ${
    knight ? 'Knights tell the truth.' : 'Knaves lie.'
  }`;
  return { speaker: s.speaker, speakerIsKnight: knight, statementTrue: truth, text };
}
