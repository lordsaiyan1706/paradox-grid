/**
 * Two-character warm-up puzzles for the interactive tutorial.
 *
 * Each statement carries an evaluator so the test suite can prove every example
 * has exactly one consistent answer and that the written explanation matches it.
 * These never touch the real puzzle engine, game state or statistics.
 */

/** true = Knight, false = Knave. Index 0 is A1, index 1 is A2. */
export type Pair = [boolean, boolean];

export interface TutorialCharacter {
  id: 'A1' | 'A2';
  text: string;
  /** Is this statement true on the given pair of identities? */
  holds: (p: Pair) => boolean;
  variant: number;
}

export interface TutorialExample {
  key: string;
  characters: [TutorialCharacter, TutorialCharacter];
  /** The unique consistent answer. */
  answer: Pair;
  /** A nudge shown after a wrong answer. Never states the answer outright. */
  hint: string;
  /** The reasoning, one short step per line. */
  explanation: string[];
}

export const TUTORIAL_EXAMPLES: TutorialExample[] = [
  {
    key: 'classic',
    characters: [
      { id: 'A1', text: 'A2 is a Knave.', holds: ([, a2]) => !a2, variant: 3 },
      { id: 'A2', text: 'A1 and I are both Knights.', holds: ([a1, a2]) => a1 && a2, variant: 1 },
    ],
    answer: [true, false],
    hint: 'Suppose A2 is a Knight. Then A2’s claim is true, so A1 is a Knight too. Does A1’s statement still hold?',
    explanation: [
      'Suppose A2 were a Knight. Then their claim is true, so A1 would be a Knight as well.',
      'But a Knight A1 says “A2 is a Knave” — that would be a lie. A Knight can’t lie. Contradiction.',
      'So A2 is a Knave. That makes A1’s statement true, so A1 is a Knight.',
      'Check: A2 claims both are Knights. That is false, exactly as a Knave’s words must be.',
    ],
  },
  {
    key: 'same-type',
    characters: [
      { id: 'A1', text: 'A2 and I are the same kind.', holds: ([a1, a2]) => a1 === a2, variant: 4 },
      { id: 'A2', text: 'A1 is a Knave.', holds: ([a1]) => !a1, variant: 6 },
    ],
    answer: [false, true],
    hint: 'Suppose A1 is a Knight. Then A2 is the same kind — a Knight. Could a Knight say “A1 is a Knave”?',
    explanation: [
      'Suppose A1 were a Knight. Then A2 is the same kind: also a Knight.',
      'But a Knight A2 would then be calling a Knight a Knave — a lie. Contradiction.',
      'So A1 is a Knave, and their claim is false: A2 is the opposite kind, a Knight.',
      'Check: A2 says “A1 is a Knave”. True — just what a Knight would say.',
    ],
  },
  {
    key: 'different-types',
    characters: [
      { id: 'A1', text: 'A2 is a Knight.', holds: ([, a2]) => a2, variant: 0 },
      { id: 'A2', text: 'A1 and I are different kinds.', holds: ([a1, a2]) => a1 !== a2, variant: 7 },
    ],
    answer: [false, false],
    hint: 'Suppose A1 is a Knight. Then A2 is a Knight too. Would A2’s claim about them still be true?',
    explanation: [
      'Suppose A1 were a Knight. Then A2 is a Knight too, so they are the same kind.',
      'Then A2’s claim “we are different kinds” would be a lie from a Knight. Contradiction.',
      'So A1 is a Knave, and their claim is false: A2 is not a Knight. A2 is a Knave.',
      'Check: A2 says they are different kinds, but both are Knaves. False — a Knave’s lie.',
    ],
  },
  {
    key: 'both-knights',
    characters: [
      { id: 'A1', text: 'A2 is a Knight.', holds: ([, a2]) => a2, variant: 5 },
      { id: 'A2', text: 'A1 and I are the same kind.', holds: ([a1, a2]) => a1 === a2, variant: 2 },
    ],
    answer: [true, true],
    hint: 'Suppose A1 is a Knave. Their claim is then false, so A2 is a Knave. Could a Knave truthfully say “we are the same kind”?',
    explanation: [
      'Suppose A1 were a Knave. Their claim is false, so A2 is a Knave too.',
      'Then both are Knaves, so A2’s “we are the same kind” would be true — and a Knave can’t tell the truth. Contradiction.',
      'So A1 is a Knight, and their claim is true: A2 is a Knight.',
      'Check: both are Knights, so A2’s statement is true, as it must be.',
    ],
  },
];

/** A character is consistent when their statement's truth matches their nature. */
export const isConsistent = (ex: TutorialExample, p: Pair) => ex.characters.every((c, i) => c.holds(p) === p[i]);

/** Every assignment of identities that satisfies both statements. */
export function consistentAssignments(ex: TutorialExample): Pair[] {
  const all: Pair[] = [
    [true, true],
    [true, false],
    [false, true],
    [false, false],
  ];
  return all.filter((p) => isConsistent(ex, p));
}
