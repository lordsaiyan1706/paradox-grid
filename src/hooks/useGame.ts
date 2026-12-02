import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  checkBoard,
  cluesRevealed,
  computeScore,
  createGame,
  revealCell,
  setMark,
  type GameMode,
  type GameState,
  type Mark,
} from '../engine/gameLogic';
import { generateHint } from '../engine/hintGenerator';
import type { Puzzle } from '../engine/types';
import type { GameRecord } from '../utils/statistics';
import { load, save } from '../utils/storage';

interface Options {
  puzzle: Puzzle;
  mode: GameMode;
  storageKey: string;
  meta?: { dateKey?: string; dailyNumber?: number };
  onFinish: (record: GameRecord) => void;
}

function restore(puzzle: Puzzle, storageKey: string, mode: GameMode, meta: Options['meta']): GameState {
  const saved = load<GameState | null>(storageKey, null);
  if (saved && saved.puzzleId === puzzle.id && Array.isArray(saved.marks) && saved.marks.length === 16) return saved;
  return createGame(puzzle, mode, meta);
}

export function useGame({ puzzle, mode, storageKey, meta, onFinish }: Options) {
  const [state, setState] = useState<GameState>(() => restore(puzzle, storageKey, mode, meta));
  const [hintLevel, setHintLevel] = useState(0);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  // Reload when the puzzle changes (e.g. new practice puzzle).
  const lastPuzzle = useRef(puzzle.id);
  useEffect(() => {
    if (lastPuzzle.current !== puzzle.id) {
      lastPuzzle.current = puzzle.id;
      setState(restore(puzzle, storageKey, mode, meta));
      setHintLevel(0);
    }
  }, [puzzle, storageKey, mode, meta]);

  // Persist every change.
  useEffect(() => {
    if (state.puzzleId === puzzle.id) save(storageKey, state);
  }, [state, storageKey, puzzle.id]);

  // Timer: ticks only while playing and the tab is visible.
  useEffect(() => {
    if (state.status !== 'playing') return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const delta = now - last;
      last = now;
      if (document.visibilityState === 'visible') setState((s) => (s.status === 'playing' ? { ...s, elapsedMs: s.elapsedMs + delta } : s));
    }, 500);
    return () => window.clearInterval(id);
  }, [state.status]);

  // Record statistics exactly once when the game ends.
  useEffect(() => {
    if (state.status === 'playing' || state.recorded) return;
    onFinishRef.current({
      puzzleId: state.puzzleId,
      mode: state.mode,
      dateKey: state.dateKey,
      dailyNumber: state.dailyNumber,
      difficulty: puzzle.difficulty,
      won: state.status === 'won',
      timeMs: state.elapsedMs,
      mistakes: state.mistakes,
      clues: cluesRevealed(state),
      hints: state.hintsUsed,
      score: computeScore(state, puzzle),
      finishedAt: Date.now(),
    });
    setState((s) => ({ ...s, recorded: true }));
  }, [state, puzzle]);

  const reveal = useCallback((i: number) => setState((s) => revealCell(s, i)), []);
  const mark = useCallback((i: number, m: Mark) => setState((s) => setMark(s, i, m)), []);
  const check = useCallback(() => {
    setState((s) => checkBoard(s, puzzle));
    setHintLevel(0);
  }, [puzzle]);

  // Hints are derived from the deduction engine on demand.
  const hint = useMemo(() => generateHint(puzzle, state.revealed, state.confirmed), [puzzle, state.revealed, state.confirmed]);
  const hintKey = `${state.revealed.join()}|${state.confirmed.join()}`;
  const lastHintKey = useRef(hintKey);
  useEffect(() => {
    if (lastHintKey.current !== hintKey) {
      lastHintKey.current = hintKey;
      setHintLevel(0);
    }
  }, [hintKey]);

  const advanceHint = useCallback(() => {
    if (hintLevel >= 3 || state.status !== 'playing') return;
    setHintLevel(hintLevel + 1);
    setState((s) => ({ ...s, hintsUsed: s.hintsUsed + 1 }));
  }, [hintLevel, state.status]);

  return { state, reveal, mark, check, hint, hintLevel, advanceHint, score: computeScore(state, puzzle) };
}
