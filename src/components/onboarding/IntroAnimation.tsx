import { ChevronLeft, ChevronRight, Crown, Drama, MessageSquareQuote, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { CharacterAvatar } from '../CharacterAvatar';
import { Logo } from '../Header';

/**
 * A short (~8 s) animated introduction in four scenes, built from CSS
 * animations and inline SVG. Scenes 1–3 advance on their own; scene 4 waits
 * for Continue. With reduced motion nothing moves and nothing auto-advances:
 * every scene is shown in its final state and the player steps through.
 */

const SCENE_MS = [2300, 2500, 3200];
const SCENES = 4;

const d = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

/* ----------------------------------------------------------------- pieces */

function MiniCell({
  id,
  variant,
  tone = 'neutral',
  size = 'md',
  children,
  className = '',
  style,
}: {
  id?: string;
  variant: number;
  tone?: 'neutral' | 'knight' | 'knave' | 'dim';
  size?: 'sm' | 'md' | 'lg';
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const box = size === 'lg' ? 'h-24 w-24 sm:h-28 sm:w-28' : size === 'md' ? 'h-[72px] w-[72px] sm:h-20 sm:w-20' : 'h-11 w-11 sm:h-12 sm:w-12';
  const toneCls =
    tone === 'knight'
      ? 'border-knight/70 bg-knight-deep/80 text-knight'
      : tone === 'knave'
        ? 'border-knave/70 bg-knave-deep/80 text-knave'
        : tone === 'dim'
          ? 'border-ink-700/60 bg-ink-850/60 text-paper/10'
          : 'border-ink-600 bg-ink-850 text-paper/30';
  return (
    <div className={`${className.includes('absolute') ? '' : 'relative'} shrink-0 overflow-hidden rounded-xl border ${box} ${toneCls} ${className}`} style={style}>
      {id && <span className="absolute left-1.5 top-1 font-mono text-[10px] text-paper-mute">{id}</span>}
      <CharacterAvatar variant={variant} className="absolute left-1/2 top-[56%] h-[62%] w-[62%] -translate-x-1/2 -translate-y-1/2" />
      {children}
    </div>
  );
}

function Unknown() {
  return (
    <span className="absolute right-1.5 top-1 font-display text-sm leading-none text-paper-mute" aria-hidden="true">
      ?
    </span>
  );
}

function Bubble({ children, delay, className = '' }: { children: ReactNode; delay: number; className?: string }) {
  return (
    <div className={`pg-bubble relative w-max max-w-[220px] rounded-xl border border-gold/50 bg-gold-deep px-3.5 py-2 font-display text-[15px] leading-snug text-paper shadow-lg ${className}`} style={d(delay)}>
      “{children}”
      <span className="absolute -bottom-[7px] left-5 h-3 w-3 rotate-45 border-b border-r border-gold/50 bg-gold-deep" />
    </div>
  );
}

function Caption({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <p className={`animate-rise text-center text-[15px] leading-relaxed text-paper-dim ${className}`} style={d(delay)}>
      {children}
    </p>
  );
}

/* ----------------------------------------------------------------- scenes */

function SceneCharacters() {
  const card = (kind: 'knight' | 'knave', delay: number) => {
    const knight = kind === 'knight';
    const Icon = knight ? Crown : Drama;
    return (
      <div
        className={`pg-enter flex w-[46%] max-w-[180px] flex-col items-center rounded-2xl border px-3 pb-4 pt-5 text-center ${
          knight ? 'border-knight/50 bg-knight-deep/40' : 'border-knave/50 bg-knave-deep/40'
        }`}
        style={d(delay)}
      >
        <span className={`flex h-10 w-10 items-center justify-center rounded-full border ${knight ? 'border-knight/60 text-knight' : 'border-knave/60 text-knave'}`}>
          <Icon className="h-5 w-5" />
        </span>
        <CharacterAvatar variant={knight ? 1 : 4} className={`mt-2 h-16 w-16 ${knight ? 'text-knight/80' : 'text-knave/80'}`} />
        <div className={`mt-2 font-display text-lg font-semibold tracking-[0.16em] ${knight ? 'text-knight' : 'text-knave'}`}>{knight ? 'KNIGHT' : 'KNAVE'}</div>
        <div className="animate-rise mt-1 text-sm text-paper" style={d(delay + 450)}>
          {knight ? 'Always tells the truth.' : 'Always lies.'}
        </div>
      </div>
    );
  };
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex w-full justify-center gap-3 sm:gap-4">
        {card('knight', 0)}
        {card('knave', 220)}
      </div>
      <Caption delay={900}>Every character is one of two types: a truth-teller or a liar.</Caption>
    </div>
  );
}

function SceneStatement() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-col items-start">
        <Bubble delay={450} className="mb-3">A2 is a Knave.</Bubble>
        <div className="grid grid-cols-2 gap-2">
          <MiniCell id="A1" variant={3} className="pg-enter ring-2 ring-gold ring-offset-2 ring-offset-ink-950" style={d(150)}>
            <Unknown />
            <span className="absolute bottom-1 left-1 rounded-md bg-gold/15 p-0.5 text-gold">
              <MessageSquareQuote className="h-3 w-3" />
            </span>
          </MiniCell>
          <MiniCell id="A2" variant={1}>
            <Unknown />
          </MiniCell>
          <MiniCell id="B1" variant={6} tone="dim" />
          <MiniCell id="B2" variant={0} tone="dim" />
        </div>
      </div>
      <div className="pg-fade flex flex-wrap justify-center gap-2 text-xs" style={d(1000)}>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold-deep/60 px-2.5 py-1 text-gold">
          <MessageSquareQuote className="h-3.5 w-3.5" /> Statement: revealed
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-600 px-2.5 py-1 text-paper-dim">
          <span className="font-display">?</span> Identity: still hidden
        </span>
      </div>
      <Caption delay={1250}>Revealing a character shows what they say, not who they are.</Caption>
    </div>
  );
}

function SceneDeduction() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-col items-start">
        <Bubble delay={0} className="mb-3">A2 is a Knave.</Bubble>
        <div className="flex items-center">
          {/* A1: neutral, then assumed Knight */}
          <div className="relative">
            <MiniCell id="A1" variant={3} size="lg">
              <Unknown />
            </MiniCell>
            <MiniCell id="A1" variant={3} size="lg" tone="knight" className="pg-fade absolute inset-0" style={d(350)}>
              <Crown className="absolute right-1.5 top-1.5 h-4 w-4" />
            </MiniCell>
            <span className="pg-fade absolute -bottom-6 left-0 right-0 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-knight" style={d(350)}>
              If Knight
            </span>
          </div>

          {/* connecting arrow */}
          <svg viewBox="0 0 60 20" className="h-5 w-12 text-gold sm:w-16" aria-hidden="true">
            <path d="M4 10 H52" pathLength={100} className="pg-draw" style={d(800)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M47 5 L54 10 L47 15" className="pg-fade" style={d(1250)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          {/* A2: neutral, then therefore Knave */}
          <div className="relative">
            <MiniCell id="A2" variant={1} size="lg">
              <Unknown />
            </MiniCell>
            <MiniCell id="A2" variant={1} size="lg" tone="knave" className="pg-fade absolute inset-0" style={d(1350)}>
              <Drama className="absolute right-1.5 top-1.5 h-4 w-4" />
            </MiniCell>
            <span className="pg-fade absolute -bottom-6 left-0 right-0 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-knave" style={d(1350)}>
              So Knave
            </span>
          </div>
        </div>
      </div>
      <Caption delay={1700} className="mt-5">
        If A1 is a <span className="text-knight">Knight</span>, the statement must be true. Therefore, A2 is a <span className="text-knave">Knave</span>.
      </Caption>
    </div>
  );
}

/** A balanced board: two of each in every row and column. */
const OBJECTIVE = 'KNKN NKNK KKNN NNKK'.replace(/ /g, '').split('') as ('K' | 'N')[];
const ORDER = [5, 0, 10, 15, 3, 9, 6, 12, 1, 14, 7, 8, 2, 13, 4, 11];

function SceneObjective() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="pg-enter grid grid-cols-4 gap-1.5 rounded-2xl border border-ink-700 bg-ink-900/60 p-2 sm:gap-2" aria-hidden="true">
        {OBJECTIVE.map((t, i) => (
          <div key={i} className="relative">
            <MiniCell variant={(i * 5) % 7} size="sm" />
            <MiniCell
              variant={(i * 5) % 7}
              size="sm"
              tone={t === 'K' ? 'knight' : 'knave'}
              className="pg-stamp absolute inset-0"
              style={d(300 + ORDER.indexOf(i) * 75)}
            >
              {t === 'K' ? <Crown className="absolute right-1 top-1 h-3 w-3" /> : <Drama className="absolute right-1 top-1 h-3 w-3" />}
            </MiniCell>
          </div>
        ))}
      </div>
      <Caption delay={250}>
        Use statements and grid rules to identify everyone.
        <span className="mt-0.5 block text-[13px] text-paper-mute">Each row and column hides two truth-tellers and two liars.</span>
      </Caption>
      <p className="animate-rise font-display text-xl text-gold sm:text-2xl" style={d(1700)}>
        Ready to solve the mystery?
      </p>
    </div>
  );
}

const SCENE_VIEWS = [SceneCharacters, SceneStatement, SceneDeduction, SceneObjective];
const SCENE_LABELS = ['Meet the characters', 'Reveal a statement', 'Make a deduction', 'Your goal'];

/* --------------------------------------------------------------- container */

export function IntroAnimation({
  open,
  reduceMotion,
  onSkip,
  onContinue,
}: {
  open: boolean;
  /** Settings toggle; the OS-level preference is detected here too. */
  reduceMotion: boolean;
  onSkip: () => void;
  onContinue: () => void;
}) {
  const [scene, setScene] = useState(0);
  const [run, setRun] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const continueRef = useRef<HTMLButtonElement>(null);

  const [osReduce, setOsReduce] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const on = () => setOsReduce(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  const still = reduceMotion || osReduce;

  // Restart from the top whenever the introduction is (re)opened.
  useEffect(() => {
    if (open) {
      setScene(0);
      setRun((r) => r + 1);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    ref.current?.focus();
  }, [open]);

  // Auto-advance through scenes 1–3.
  useEffect(() => {
    if (!open || still || scene >= SCENES - 1) return;
    const t = window.setTimeout(() => setScene((s) => Math.min(s + 1, SCENES - 1)), SCENE_MS[scene]);
    return () => window.clearTimeout(t);
  }, [open, still, scene, run]);

  useEffect(() => {
    if (open && scene === SCENES - 1) continueRef.current?.focus({ preventScroll: true });
  }, [open, scene]);

  const replay = useCallback(() => {
    setScene(0);
    setRun((r) => r + 1);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSkip();
      else if (e.key === 'ArrowRight') setScene((s) => Math.min(s + 1, SCENES - 1));
      else if (e.key === 'ArrowLeft') setScene((s) => Math.max(s - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onSkip]);

  if (!open) return null;
  const View = SCENE_VIEWS[scene];
  const last = scene === SCENES - 1;

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Introduction to Paradox Grid"
      className="fixed inset-0 z-[60] flex animate-fadein flex-col bg-ink-950/[0.97] outline-none backdrop-blur"
      style={{ backgroundImage: 'radial-gradient(ellipse at top, rgba(214,173,92,0.07), transparent 60%)' }}
    >
      <div className="mx-auto flex w-full max-w-xl items-center justify-between px-4 pt-4 sm:pt-6">
        <span className="flex items-center gap-2">
          <Logo />
          <span className="font-display text-[15px] font-semibold tracking-[0.08em]">PARADOX GRID</span>
        </span>
        <button type="button" className="rounded-lg px-2.5 py-1.5 text-sm text-paper-mute transition hover:bg-ink-800 hover:text-paper" onClick={onSkip}>
          Skip introduction
        </button>
      </div>

      {/* progress */}
      <div className="mx-auto mt-4 flex w-full max-w-xl gap-1.5 px-4" role="tablist" aria-label="Introduction scenes">
        {SCENE_LABELS.map((label, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={i === scene}
            aria-label={`Scene ${i + 1}: ${label}`}
            onClick={() => setScene(i)}
            className="group flex-1 py-2"
          >
            <span className="block h-1 overflow-hidden rounded-full bg-ink-700 transition group-hover:bg-ink-600">
              {i < scene && <span className="block h-full w-full bg-gold/80" />}
              {i === scene && (
                <span
                  key={`${run}-${scene}`}
                  className={`block h-full w-full bg-gold ${still || last ? '' : 'pg-fill'}`}
                  style={still || last ? undefined : { animationDuration: `${SCENE_MS[scene]}ms` }}
                />
              )}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-1 items-center justify-center overflow-y-auto px-4 py-4">
        <div className="w-full max-w-md" aria-live="polite">
          <div className="label mb-5 text-center text-gold/90">
            {scene + 1} / {SCENES} · {SCENE_LABELS[scene]}
          </div>
          <div key={`${run}-${scene}`} className="flex min-h-[320px] items-center justify-center">
            <View />
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-xl items-center gap-2 px-4 pb-6 sm:pb-8">
        <button type="button" className="icon-btn border border-ink-700" onClick={() => setScene((s) => Math.max(0, s - 1))} disabled={scene === 0} aria-label="Previous scene">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button type="button" className="btn-ghost" onClick={replay}>
          <RotateCcw className="h-4 w-4" /> Replay
        </button>
        <span className="flex-1" />
        {last ? (
          <button ref={continueRef} type="button" className="btn-primary px-6" onClick={onContinue}>
            Continue <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button type="button" className="btn-ghost" onClick={() => setScene((s) => Math.min(SCENES - 1, s + 1))}>
            Next <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
