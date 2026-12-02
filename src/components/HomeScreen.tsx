import { BarChart3, CalendarDays, Check, CircleHelp, Dices, Play, X } from 'lucide-react';
import { useState } from 'react';
import type { GameState } from '../engine/gameLogic';
import type { Difficulty } from '../engine/types';
import { formatNumber, formatTime } from '../utils/dateUtils';
import { Logo } from './Header';

const DIFFS: Difficulty[] = ['easy', 'medium', 'hard'];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function HomeScreen({
  dailyNumber,
  dailyDifficulty,
  dailyState,
  practiceState,
  onDaily,
  onPractice,
  onContinuePractice,
  onHelp,
  onStats,
}: {
  dailyNumber: number;
  dailyDifficulty: Difficulty;
  dailyState: GameState | null;
  practiceState: GameState | null;
  onDaily: () => void;
  onPractice: (d: Difficulty) => void;
  onContinuePractice: () => void;
  onHelp: () => void;
  onStats: () => void;
}) {
  const [diff, setDiff] = useState<Difficulty>('medium');
  const dailyStatus = dailyState?.status ?? 'new';
  const dailyStarted = !!dailyState && (dailyState.elapsedMs > 1500 || dailyState.marks.some(Boolean));
  const practiceInProgress = practiceState?.status === 'playing' && (practiceState.elapsedMs > 1500 || practiceState.marks.some(Boolean));

  return (
    <main className="mx-auto flex min-h-[calc(100vh-3.5rem)] w-full max-w-lg flex-col justify-center px-4 py-10">
      <div className="mb-10 flex animate-rise flex-col items-center text-center">
        <Logo size="lg" />
        <h1 className="mt-5 whitespace-nowrap font-display text-[30px] font-semibold tracking-[0.08em] min-[400px]:text-4xl sm:text-5xl">PARADOX GRID</h1>
        <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-paper-dim">Everyone has a secret. Nobody breaks their nature.</p>
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onDaily}
          className="card group flex animate-rise items-center gap-4 p-4 text-left transition hover:border-gold/50 [animation-delay:60ms]"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-gold-deep text-gold">
            <CalendarDays className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2">
              <span className="font-display text-lg">Daily Challenge</span>
              <span className="font-mono text-xs text-gold">{formatNumber(dailyNumber)}</span>
            </span>
            <span className="block text-sm text-paper-mute">
              {dailyStatus === 'won' && dailyState ? (
                <span className="inline-flex items-center gap-1 text-knight"><Check className="h-3.5 w-3.5" /> Solved in {formatTime(dailyState.elapsedMs)}</span>
              ) : dailyStatus === 'lost' ? (
                <span className="inline-flex items-center gap-1 text-knave"><X className="h-3.5 w-3.5" /> Not solved — see the solution</span>
              ) : dailyStarted ? (
                `In progress · ${cap(dailyDifficulty)}`
              ) : (
                `Today's shared puzzle · ${cap(dailyDifficulty)}`
              )}
            </span>
          </span>
          <Play className="h-4 w-4 text-paper-mute transition group-hover:text-gold" />
        </button>

        <div className="card animate-rise p-4 [animation-delay:120ms]">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-ink-600 bg-ink-800 text-paper-dim">
              <Dices className="h-5 w-5" />
            </span>
            <span className="flex-1">
              <span className="block font-display text-lg">Practice Mode</span>
              <span className="block text-sm text-paper-mute">Unlimited verified puzzles</span>
            </span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-1 rounded-xl border border-ink-700 bg-ink-900/60 p-1" role="radiogroup" aria-label="Difficulty">
            {DIFFS.map((d) => (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={diff === d}
                onClick={() => setDiff(d)}
                className={`rounded-lg py-1.5 text-sm transition ${diff === d ? 'bg-ink-700 text-paper' : 'text-paper-mute hover:text-paper'}`}
              >
                {cap(d)}
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn-primary flex-1" onClick={() => onPractice(diff)}>
              New {diff} puzzle
            </button>
            {practiceInProgress && (
              <button type="button" className="btn-ghost" onClick={onContinuePractice}>
                Continue
              </button>
            )}
          </div>
        </div>

        <div className="grid animate-rise grid-cols-2 gap-3 [animation-delay:180ms]">
          <button type="button" className="btn-ghost py-3" onClick={onHelp}>
            <CircleHelp className="h-4 w-4" /> How to Play
          </button>
          <button type="button" className="btn-ghost py-3" onClick={onStats}>
            <BarChart3 className="h-4 w-4" /> Statistics
          </button>
        </div>
      </div>
      <p className="mt-10 text-center text-xs text-paper-mute">Every puzzle is machine-verified: one solution, reachable by logic alone.</p>
    </main>
  );
}
