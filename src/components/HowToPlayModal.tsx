import { ArrowRight, CheckCheck, ChevronLeft, ChevronRight, CircleHelp, Crown, Drama, Eye, Lock, MessageSquareQuote, Play, RotateCcw, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { CharacterAvatar } from './CharacterAvatar';
import { Modal } from './Modal';
import { TutorialPuzzle } from './onboarding/TutorialPuzzle';

/* ------------------------------------------------------------------ visuals */

function Tile({ tone = 'neutral', variant, id, children }: { tone?: 'neutral' | 'knight' | 'knave'; variant: number; id?: string; children?: ReactNode }) {
  const cls =
    tone === 'knight' ? 'border-knight/60 bg-knight-deep/70 text-knight' : tone === 'knave' ? 'border-knave/60 bg-knave-deep/70 text-knave' : 'border-ink-600 bg-ink-850 text-paper/30';
  return (
    <span className={`relative block h-14 w-14 shrink-0 overflow-hidden rounded-xl border ${cls}`}>
      {id && <span className="absolute left-1 top-0.5 font-mono text-[9px] text-paper-mute">{id}</span>}
      <CharacterAvatar variant={variant} className="absolute left-1/2 top-[56%] h-[62%] w-[62%] -translate-x-1/2 -translate-y-1/2" />
      <span className="absolute right-1 top-1">
        {tone === 'knight' ? <Crown className="h-3 w-3" /> : tone === 'knave' ? <Drama className="h-3 w-3" /> : <span className="font-display text-[11px] leading-none text-paper-mute">?</span>}
      </span>
      {children}
    </span>
  );
}

function StatementVisual() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-ink-700 bg-ink-900/60 p-4">
      <div className="flex items-end gap-3">
        <Tile variant={3} id="B2">
          <span className="absolute bottom-0.5 left-0.5 rounded bg-gold/15 p-0.5 text-gold">
            <MessageSquareQuote className="h-2.5 w-2.5" />
          </span>
        </Tile>
        <div className="relative mb-6 rounded-xl border border-gold/50 bg-gold-deep px-3 py-2 font-display text-[15px] text-paper">
          “C4 is a Knight.”
          <span className="absolute -left-[7px] bottom-3 h-3 w-3 rotate-45 border-b border-l border-gold/50 bg-gold-deep" />
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold-deep/60 px-2.5 py-1 text-gold">
          <MessageSquareQuote className="h-3.5 w-3.5" /> You know what B2 says
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-600 px-2.5 py-1 text-paper-dim">
          <span className="font-display">?</span> You don’t know if it’s true
        </span>
      </div>
    </div>
  );
}

function DeduceVisual() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-ink-700 bg-ink-900/60 p-4">
      <div className="flex items-center gap-2 sm:gap-3">
        <span className="font-mono text-[11px] text-paper-mute">A</span>
        <Tile tone="knight" variant={1} id="A1" />
        <Tile variant={5} id="A2" />
        <Tile tone="knight" variant={2} id="A3" />
        <Tile variant={6} id="A4" />
      </div>
      <ArrowRight className="h-4 w-4 rotate-90 text-gold" />
      <div className="flex items-center gap-2 sm:gap-3">
        <span className="font-mono text-[11px] text-paper-mute">A</span>
        <Tile tone="knight" variant={1} id="A1" />
        <span className="animate-pop"><Tile tone="knave" variant={5} id="A2" /></span>
        <Tile tone="knight" variant={2} id="A3" />
        <span className="animate-pop"><Tile tone="knave" variant={6} id="A4" /></span>
      </div>
      <p className="text-center text-[13px] text-paper-dim">Row A already has its two Knights, so A2 and A4 must be the two Knaves.</p>
    </div>
  );
}

function MarkVisual() {
  return (
    <div className="grid gap-2 rounded-xl border border-ink-700 bg-ink-900/60 p-4 text-[13px] sm:grid-cols-3">
      <div className="flex items-center gap-2.5 rounded-lg border border-knight/40 bg-knight/10 px-3 py-2 text-knight">
        <Lock className="h-4 w-4 shrink-0" /> Right: locked in
      </div>
      <div className="flex items-center gap-2.5 rounded-lg border border-knave/40 bg-knave/10 px-3 py-2 text-knave">
        <X className="h-4 w-4 shrink-0" /> Wrong: costs 1 of 3 mistakes
      </div>
      <div className="flex items-center gap-2.5 rounded-lg border border-ink-600 px-3 py-2 text-paper-dim">
        <CircleHelp className="h-4 w-4 shrink-0" /> Unmarked: never penalised
      </div>
    </div>
  );
}

function Point({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex gap-3 text-sm leading-relaxed">
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">{icon}</span>
      <span className="text-paper">{children}</span>
    </li>
  );
}

/* -------------------------------------------------------------------- pages */

const STEPS = [
  { short: 'Read', label: 'Step 1 · Read the statement', heading: 'Discover what each character is saying.' },
  { short: 'Deduce', label: 'Step 2 · Think and deduce', heading: 'Use logic to figure out who is telling the truth.' },
  { short: 'Mark', label: 'Step 3 · Mark your answer', heading: 'Identify every Knight and Knave.' },
  { short: 'Try it', label: 'Try it yourself', heading: 'Solve a two-character mystery.' },
];

function StepRead() {
  return (
    <>
      <ul className="mb-4 space-y-2">
        <Point icon={<Crown className="h-4 w-4 text-knight" />}>
          <span className="text-knight">Knights</span> always tell the truth.
        </Point>
        <Point icon={<Drama className="h-4 w-4 text-knave" />}>
          <span className="text-knave">Knaves</span> always lie.
        </Point>
        <Point icon={<Eye className="h-4 w-4 text-gold" />}>Reveal a character to read their statement.</Point>
        <Point icon={<span className="font-display text-paper-mute">?</span>}>
          Revealing a character does <strong className="font-semibold">not</strong> reveal their identity. You still have to work that out.
        </Point>
      </ul>
      <StatementVisual />
    </>
  );
}

function StepDeduce() {
  return (
    <>
      <ul className="mb-4 space-y-2">
        <Point icon={<span className="font-mono text-xs text-gold">↔</span>}>Every row has exactly two Knights and two Knaves.</Point>
        <Point icon={<span className="font-mono text-xs text-gold">↕</span>}>Every column has exactly two Knights and two Knaves.</Point>
        <Point icon={<MessageSquareQuote className="h-4 w-4 text-gold" />}>
          Combine what characters say with these grid rules. Statements describe the actual hidden identities, not your guesses.
        </Point>
      </ul>
      <DeduceVisual />
    </>
  );
}

function StepMark() {
  return (
    <>
      <ul className="mb-4 space-y-2">
        <Point icon={<Crown className="h-4 w-4 text-knight" />}>
          Mark each character as Knight, Knave or Unknown: use the tool bar or the buttons under their statement.
        </Point>
        <Point icon={<CheckCheck className="h-4 w-4 text-paper" />}>Press <strong className="font-semibold">Check my answers</strong> to verify what you’ve marked.</Point>
        <Point icon={<X className="h-4 w-4 text-knave" />}>Each incorrect mark costs one mistake. Three mistakes and the game ends.</Point>
        <Point icon={<CircleHelp className="h-4 w-4 text-paper-mute" />}>Unmarked characters are never penalised, so only mark what you’re sure of.</Point>
      </ul>
      <MarkVisual />
      <details className="mt-4 rounded-xl border border-ink-700 px-4 py-2.5 text-xs text-paper-mute">
        <summary className="cursor-pointer text-[13px] text-paper-dim">Controls, keyboard and coordinates</summary>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <p><span className="text-paper-dim">Tool bar:</span> choose what tapping a character does. <em>Reveal</em> reads their statement; <em>Knight</em> / <em>Knave</em> mark them; <em>Clear</em> removes a mark.</p>
          <p><span className="text-paper-dim">Keyboard:</span> arrows move, R reveals, K / N mark, U or Backspace clears, Enter checks your answers.</p>
          <p><span className="text-paper-dim">Neighbours</span> are the up-to-four characters directly above, below, left and right.</p>
          <p><span className="text-paper-dim">Coordinates:</span> rows A–D run top to bottom, columns 1–4 left to right.</p>
        </div>
      </details>
    </>
  );
}

/* -------------------------------------------------------------------- modal */

export function HowToPlayModal({
  open,
  onClose,
  onboarding = false,
  initialPage = 0,
  onReplayIntro,
  onTutorialSolved,
  onStartFirstGame,
}: {
  open: boolean;
  onClose: () => void;
  /** First-time flow: ends with a "start my first puzzle" call to action. */
  onboarding?: boolean;
  /** 0–2: the three steps; 3: the interactive mini-puzzle. */
  initialPage?: number;
  onReplayIntro: () => void;
  onTutorialSolved: () => void;
  onStartFirstGame: () => void;
}) {
  const [page, setPage] = useState(0);
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    if (open) {
      setPage(Math.min(Math.max(initialPage, 0), STEPS.length - 1));
      setSolved(false);
    }
  }, [open, initialPage]);

  const step = STEPS[page];
  const last = page === STEPS.length - 1;

  return (
    <Modal open={open} onClose={onClose} title="How to play" wide>
      {/* step pills */}
      <div className="mb-4 grid grid-cols-4 gap-1 rounded-xl border border-ink-700 bg-ink-900/60 p-1" role="tablist" aria-label="Tutorial steps">
        {STEPS.map((s, i) => (
          <button
            key={s.short}
            type="button"
            role="tab"
            aria-selected={i === page}
            onClick={() => setPage(i)}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-1 py-1.5 text-xs transition ${
              i === page ? 'bg-ink-700 text-paper' : 'text-paper-mute hover:text-paper'
            }`}
          >
            <span className={`font-mono text-[10px] ${i === page ? 'text-gold' : ''}`}>{i < 3 ? i + 1 : '★'}</span>
            {s.short}
          </button>
        ))}
      </div>

      <div key={page} className="animate-fadein">
        <div className="label mb-1 text-gold/90">{step.label}</div>
        <h3 className="mb-3 font-display text-xl leading-snug text-paper">{step.heading}</h3>
        {page === 0 && <StepRead />}
        {page === 1 && <StepDeduce />}
        {page === 2 && <StepMark />}
        {page === 3 && (
          <TutorialPuzzle
            onSolved={() => {
              setSolved(true);
              onTutorialSolved();
            }}
          />
        )}
      </div>

      <div className="sticky bottom-0 -mx-5 -mb-4 mt-5 flex flex-wrap items-center gap-2 border-t border-ink-700 bg-ink-850 px-5 py-3">
        {page > 0 ? (
          <button type="button" className="btn-ghost px-3" onClick={() => setPage(page - 1)}>
            <ChevronLeft className="h-4 w-4" /> Back
          </button>
        ) : (
          <button type="button" className="btn-ghost px-3 text-paper-dim" onClick={onReplayIntro}>
            <RotateCcw className="h-4 w-4" /> Replay introduction
          </button>
        )}
        <span className="flex-1" />
        {onboarding && !solved && (
          <button type="button" className="rounded-lg px-2.5 py-2 text-sm text-paper-mute transition hover:text-paper" onClick={onClose}>
            Skip tutorial
          </button>
        )}
        {!last ? (
          <button type="button" className="btn-primary" onClick={() => setPage(page + 1)}>
            {page === 2 ? 'Try an example' : 'Next'} <ChevronRight className="h-4 w-4" />
          </button>
        ) : onboarding ? (
          <button type="button" className="btn-primary" onClick={onStartFirstGame} disabled={!solved}>
            <Play className="h-4 w-4" /> Start my first puzzle
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={onClose}>
            Done
          </button>
        )}
      </div>
    </Modal>
  );
}
