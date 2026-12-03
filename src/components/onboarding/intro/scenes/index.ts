import type { ComponentType } from 'react';
import { SceneCharacters } from './SceneCharacters';
import { SceneGridRules } from './SceneGridRules';
import { SceneLogic } from './SceneLogic';
import { SceneStatements } from './SceneStatements';
import { SceneYourTurn } from './SceneYourTurn';

export interface SceneProps {
  /** Return to the first screen. */
  onReplay: () => void;
}

export interface IntroScene {
  id: string;
  label: string;
  Component: ComponentType<SceneProps>;
}

/** The five introduction screens, in order. Each is self-contained. */
export const INTRO_SCENES: IntroScene[] = [
  { id: 'characters', label: 'The characters', Component: SceneCharacters },
  { id: 'statements', label: 'Statements', Component: SceneStatements },
  { id: 'logic', label: 'Deduction', Component: SceneLogic },
  { id: 'grid', label: 'The grid', Component: SceneGridRules },
  { id: 'your-turn', label: 'Your turn', Component: SceneYourTurn },
];
