import { Check, Copy, Crown, Drama, RefreshCw, Trophy } from 'lucide-react';
import { useState } from 'react';
import { explainStatement } from '../engine/explain';
import { MAX_MISTAKES, cluesRevealed, type GameState } from '../engine/gameLogic';
import { coord } from '../engine/grid';
import type { Puzzle } from '../engine/types';
import { formatTime } from '../utils/dateUtils';
import { buildShareText, copyToClipboard } from '../utils/shareResults';
import { Modal } from './Modal';

function Metric({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-xl border border-ink-700 bg-ink-900/50 px-3 py-2.5">
      <div className="text-[11px] text-paper-mute">{label}</div>
      <div className="font-display text-xl tabular-nums">
        {value}
        {sub && <span className="ml-1.5 font-sans text-xs text-paper-mute">{sub}</span>}
      </div>
    </div>
  );
}

export function CompletionModal({
  open,
  onClose,
  state,
  puzzle,
  score,
  onNewPuzzle,
}: {
  open: boolean;
  onClose: () => void;
  state: GameState;
  puzzle: Puzzle;
  score: number;
  onNewPuzzle?: () => void;
}) {
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
  const won = state.status === 'won';
  const share = buildShareText(state);

  const doCopy = async () => {
    const ok = await copyToClipboard(share);
    setCopied(ok ? 'ok' : 'fail');
    window.setTimeout(() => setCopied('idle'), 2200);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide={!won}
      title={won ? <span className="flex items-center gap-2"><Trophy className="h-5 w-5 text-gold" />Solved</span> : 'Out of mistakes'}
    >
      <p className="mb-4 text-sm text-paper-dim">
        {won
          ? 'Every Knight and Knave identified through pure logic.'
          : 'The true identities are now shown on the board. Below: why each statement fits its speaker.'}
      </p>
      <div className={`grid grid-cols-2 gap-2 ${won ? '' : 'sm:grid-cols-4'}`}>
        <Metric label="Time" value={formatTime(state.elapsedMs)} />
        <Metric label="Mistakes" value={`${state.mistakes}/${MAX_MISTAKES}`} />
        <Metric label="Clues revealed" value={cluesRevealed(state)} sub={`par ${puzzle.par}`} />
        <Metric label="Difficulty" value={puzzle.difficulty[0].toUpperCase() + puzzle.difficulty.slice(1)} />
      </div>
      {won && (
        <div className="mt-2 flex items-baseline justify-between rounded-xl border border-gold/40 bg-gold-deep/50 px-4 py-2.5">
          <span className="text-sm text-gold">Score</span>
          <span className="font-display text-2xl tabular-nums text-gold">{score}</span>
        </div>
      )}

      <div className="mt-4">
        <div className="label mb-2">Share (spoiler-free)</div>
        <pre className="whitespace-pre-wrap rounded-xl border border-ink-700 bg-ink-900/70 p-3 font-sans text-[13px] leading-snug text-paper-dim">{share}</pre>
        <div className="mt-2 flex gap-2">
          <button type="button" className="btn-primary flex-1" onClick={doCopy}>
            {copied === 'ok' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied === 'ok' ? 'Copied!' : copied === 'fail' ? 'Copy failed' : 'Copy result'}
          </button>
          {onNewPuzzle && (
            <button type="button" className="btn-ghost flex-1" onClick={onNewPuzzle}>
              <RefreshCw className="h-4 w-4" /> New puzzle
            </button>
          )}
        </div>
      </div>

      {!won && (
        <div className="mt-5">
          <div className="label mb-2">Every statement explained</div>
          <ul className="space-y-1.5">
            {puzzle.statements.map((s) => {
              const ex = explainStatement(s, puzzle.solution);
              return (
                <li key={s.id} className="rounded-lg border border-ink-700 bg-ink-900/40 px-3 py-2 text-[13px] leading-snug">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-gold">{coord(s.speaker)}</span>
                    <span className={ex.speakerIsKnight ? 'text-knight' : 'text-knave'}>
                      {ex.speakerIsKnight ? <Crown className="h-3.5 w-3.5" /> : <Drama className="h-3.5 w-3.5" />}
                    </span>
                    <span className="font-display text-paper">“{s.text}”</span>
                  </div>
                  <p className="mt-0.5 text-paper-mute">{ex.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Modal>
  );
}
