import { Clock, Eye, Trophy } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cluesRevealed, pendingMarks, type GameMode, type GameState } from '../engine/gameLogic';
import { coord } from '../engine/grid';
import { hashString } from '../engine/seededRandom';
import type { Puzzle } from '../engine/types';
import { useGame } from '../hooks/useGame';
import type { Settings } from '../hooks/useSettings';
import { formatTime } from '../utils/dateUtils';
import type { GameRecord } from '../utils/statistics';
import type { CellView } from './CharacterCell';
import { CluePanel } from './CluePanel';
import { CompletionModal } from './CompletionModal';
import { GameControls, ToolBar, type Tool } from './GameControls';
import { GameGrid } from './GameGrid';
import { HintModal } from './HintModal';
import { MistakeIndicator } from './MistakeIndicator';
import { FirstGameGuide } from './onboarding/FirstGameGuide';
import { acknowledgeGuide, advanceGuide, startGuide, type GuideSnapshot, type GuideState } from '../onboarding/onboardingState';

const guideSnapshot = (s: GameState): GuideSnapshot => ({
  status: s.status,
  revealedCount: cluesRevealed(s),
  pendingCount: pendingMarks(s).length,
  confirmedCount: s.confirmed.filter(Boolean).length,
  checkSeq: s.lastCheck?.seq ?? 0,
  lastCheckConfirmed: s.lastCheck?.newlyConfirmed.length ?? 0,
});

interface Props {
  puzzle: Puzzle;
  mode: GameMode;
  storageKey: string;
  meta?: { dateKey?: string; dailyNumber?: number };
  settings: Settings;
  onFinish: (r: GameRecord) => void;
  onNewPuzzle?: () => void;
  /** True while any app-level modal is open (keyboard shortcuts pause). */
  modalOpen: boolean;
  /** Show first-game contextual tips. */
  guided?: boolean;
  /** Tips finished or dismissed. */
  onGuideDone?: () => void;
}

export function GameScreen({ puzzle, mode, storageKey, meta, settings, onFinish, onNewPuzzle, modalOpen, guided = false, onGuideDone }: Props) {
  const { state, reveal, mark, check, hint, hintLevel, advanceHint, score } = useGame({ puzzle, mode, storageKey, meta, onFinish });
  const [selected, setSelected] = useState<number | null>(puzzle.initialRevealed[0] ?? null);
  const [tool, setTool] = useState<Tool>('inspect');
  const [hintOpen, setHintOpen] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);
  const over = state.status !== 'playing';

  useEffect(() => {
    setSelected(puzzle.initialRevealed[0] ?? null);
    setTool('inspect');
    setResultOpen(false);
  }, [puzzle.id, puzzle.initialRevealed]);

  // Open the result dialog shortly after the game ends (lets the board animate first).
  const [endedHere, setEndedHere] = useState(false);
  useEffect(() => {
    if (state.status === 'playing') {
      setEndedHere(true);
      return;
    }
    if (!endedHere) return;
    const t = window.setTimeout(() => setResultOpen(true), state.status === 'won' ? 1300 : 700);
    return () => window.clearTimeout(t);
  }, [state.status, endedHere]);

  // ---- First-game guidance -------------------------------------------------
  const [guide, setGuide] = useState<GuideState | null>(() => (guided ? startGuide(guideSnapshot(state)) : null));
  useEffect(() => {
    setGuide((g) => (g ? advanceGuide(g, guideSnapshot(state)) : g));
  }, [state]);
  const guideStage = guide?.stage ?? 'done';
  const onGuideDoneRef = useRef(onGuideDone);
  onGuideDoneRef.current = onGuideDone;
  useEffect(() => {
    if (guide && guideStage === 'done') onGuideDoneRef.current?.();
  }, [guide, guideStage]);
  useEffect(() => {
    if (guideStage === 'reveal') setTool('inspect');
    if (guideStage === 'reveal' || guideStage === 'done' || guideStage === 'great') return;
    // Bring the highlighted control into view (the clue panel sits below the grid on phones).
    const id = window.requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>('[data-guide-active]');
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top < 64 || r.bottom > window.innerHeight - 180) {
        const still = settings.reduceMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, [guideStage, settings.reduceMotion]);
  /** A hidden character worth revealing first: one the opening statements talk about. */
  const guideCell = useMemo(() => {
    const hidden = (i: number) => !puzzle.initialRevealed.includes(i);
    for (const r of puzzle.initialRevealed) for (const t of puzzle.statements[r].refs) if (hidden(t)) return t;
    return Array.from({ length: 16 }, (_, i) => i).find(hidden) ?? 0;
  }, [puzzle]);

  const variants = useMemo(() => Array.from({ length: 16 }, (_, i) => hashString(`${puzzle.id}:${i}`) % 8), [puzzle.id]);

  const handleCell = useCallback(
    (i: number) => {
      setSelected(i);
      if (over) return;
      if (tool === 'inspect') {
        if (!state.revealed[i] && !settings.confirmReveal) reveal(i);
      } else if (tool === 'erase') {
        mark(i, null);
      } else {
        mark(i, state.marks[i] === tool ? null : tool);
      }
    },
    [over, tool, state.revealed, state.marks, settings.confirmReveal, reveal, mark],
  );

  // Keyboard controls.
  useEffect(() => {
    if (modalOpen || hintOpen || resultOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      const cur = selected ?? 0;
      const moves: Record<string, number> = { arrowup: -4, arrowdown: 4, arrowleft: -1, arrowright: 1 };
      if (k in moves) {
        e.preventDefault();
        const d = moves[k];
        const r = Math.floor(cur / 4);
        const c = cur % 4;
        const next = d === -1 ? r * 4 + ((c + 3) % 4) : d === 1 ? r * 4 + ((c + 1) % 4) : (cur + d + 16) % 16;
        setSelected(next);
        return;
      }
      if (over || selected === null) return;
      if (k === 'k') mark(selected, 'K');
      else if (k === 'n') mark(selected, 'N');
      else if (k === 'u' || k === 'backspace' || k === 'delete' || k === '0') mark(selected, null);
      else if (k === 'r') reveal(selected);
      else if (k === 'enter' && (e.target as HTMLElement)?.tagName !== 'BUTTON') check();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen, hintOpen, resultOpen, selected, over, mark, reveal, check]);

  const pending = pendingMarks(state).length;
  const refs = selected !== null && state.revealed[selected] ? puzzle.statements[selected].refs : [];
  const showFocus = hintLevel >= 2 && !over ? hint.focus : [];
  const lc = state.lastCheck;

  const cells: CellView[] = Array.from({ length: 16 }, (_, i) => ({
    index: i,
    variant: variants[i],
    revealed: state.revealed[i],
    mark: state.marks[i],
    confirmed: state.confirmed[i],
    selected: selected === i,
    referenced: refs.includes(i),
    hinted: showFocus.includes(i),
    wrong: !!lc?.wrong.includes(i) && !over,
    justConfirmed: !!lc?.newlyConfirmed.includes(i) && state.status === 'playing',
    truth: state.status === 'lost' ? (puzzle.solution[i] === 1 ? 'K' : 'N') : null,
    celebrate: state.status === 'won' && endedHere,
    checkSeq: lc?.seq ?? 0,
    spotlight: guideStage === 'reveal' && i === guideCell && !state.revealed[i],
    preview: over
      ? null
      : tool === 'inspect'
        ? !state.revealed[i] && !settings.confirmReveal
          ? 'reveal'
          : null
        : (tool === 'K' || tool === 'N') && !state.marks[i] && !state.confirmed[i]
          ? tool
          : null,
  }));

  let feedback: { tone: 'good' | 'bad' | 'neutral'; text: string } | null = null;
  if (state.status === 'won') feedback = { tone: 'good', text: 'Every identity confirmed. Brilliant deduction.' };
  else if (state.status === 'lost') feedback = { tone: 'bad', text: 'Three mistakes — the true identities are now shown.' };
  else if (lc) {
    const ok = lc.newlyConfirmed.length;
    const bad = lc.wrong.length;
    feedback = bad
      ? {
          tone: 'bad',
          text: `${bad} marking${bad > 1 ? 's were' : ' was'} wrong (${lc.wrong.map(coord).join(', ')}) — one mistake used.${ok ? ` ${ok} confirmed.` : ''}`,
        }
      : { tone: 'good', text: `${ok} marking${ok === 1 ? '' : 's'} confirmed. ${16 - state.confirmed.filter(Boolean).length} to go.` };
  }

  return (
    <main className={`mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6 ${guideStage !== 'done' ? 'pb-48 lg:pb-12' : 'pb-12'}`}>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-10">
        <section className="flex flex-col gap-3">
          <div className="mx-auto flex w-full max-w-[520px] items-center justify-between gap-3 rounded-xl border border-ink-700 bg-ink-850 px-3.5 py-2.5 text-sm">
            <span className="flex items-center gap-1.5 tabular-nums text-paper-dim" aria-label="Elapsed time">
              <Clock className="h-4 w-4 text-paper-mute" />
              {settings.showTimer || over ? formatTime(state.elapsedMs) : '––:––'}
            </span>
            <span className="flex items-center gap-1.5 tabular-nums text-paper-dim" title={`Par: ${puzzle.par} clues`}>
              <Eye className="h-4 w-4 text-gold" />
              {cluesRevealed(state)}
              <span className="text-paper-mute">/16 clues</span>
            </span>
            <MistakeIndicator mistakes={state.mistakes} />
          </div>

          <GameGrid cells={cells} onCellClick={handleCell} />
          <ToolBar tool={tool} onTool={setTool} disabled={over} />
        </section>

        <aside className="mx-auto mt-4 flex w-full max-w-[520px] flex-col gap-3 lg:mt-0">
          <FirstGameGuide
            stage={guideStage}
            retry={!!guide?.retry}
            onNext={() => setGuide((g) => (g ? acknowledgeGuide(g) : g))}
            onSkip={() => setGuide((g) => (g ? { ...g, stage: 'done' } : g))}
          />
          {over ? (
            <button type="button" className="btn-primary" onClick={() => setResultOpen(true)}>
              <Trophy className="h-4 w-4" /> {state.status === 'won' ? 'View results' : 'View solution & explanations'}
            </button>
          ) : (
            <GameControls
              onCheck={check}
              onHint={() => setHintOpen(true)}
              canCheck={pending > 0}
              disabled={over}
              pendingCount={pending}
              spotlightCheck={guideStage === 'check'}
            />
          )}
          <div aria-live="polite" className="min-h-[1.25rem]">
            {feedback && (
              <p
                key={`${lc?.seq}-${state.status}`}
                className={[
                  'animate-rise rounded-lg px-3 py-2 text-[13px] leading-snug',
                  feedback.tone === 'good' ? 'bg-knight/10 text-knight' : feedback.tone === 'bad' ? 'bg-knave/10 text-knave' : 'text-paper-dim',
                ].join(' ')}
              >
                {feedback.text}
              </p>
            )}
            {!feedback && !over && (
              <p className="px-1 text-[13px] text-paper-mute">
                Mark the characters you’ve worked out, then check your answers. Unmarked characters are never penalised.
              </p>
            )}
          </div>
          <CluePanel
            puzzle={puzzle}
            state={state}
            selected={selected}
            variants={variants}
            onReveal={reveal}
            onMark={mark}
            onSelect={setSelected}
            spotlight={guideStage === 'read' ? 'statement' : guideStage === 'mark' ? 'identity' : null}
          />
        </aside>
      </div>

      <HintModal open={hintOpen} onClose={() => setHintOpen(false)} hint={hint} level={hintLevel} onMore={advanceHint} />
      <CompletionModal
        open={resultOpen}
        onClose={() => setResultOpen(false)}
        state={state}
        puzzle={puzzle}
        score={score}
        onNewPuzzle={onNewPuzzle}
      />
    </main>
  );
}

