import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Logo } from '../../Header';
import { INTRO_SCENES } from './scenes';

const EXIT_MS = 300;
const pad = (n: number) => String(n).padStart(2, '0');

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const on = () => setReduce(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return reduce;
}

/**
 * Five-screen introduction. The player alone decides when to move on: there
 * are no timers that change screens. Each screen plays its own entrance once
 * and then waits. Back / Next / Skip, arrow keys and Escape are supported.
 */
export function IntroExperience({
  open,
  reduceMotion,
  onSkip,
  onContinue,
}: {
  open: boolean;
  /** The in-game "Reduce motion" setting; the OS preference is detected here too. */
  reduceMotion: boolean;
  /** "Skip introduction" or Escape. */
  onSkip: () => void;
  /** "Let's play" on the last screen. */
  onContinue: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [dir, setDir] = useState<1 | -1>(1);
  const [visit, setVisit] = useState(0); // remounts a screen so its entrance replays
  const timer = useRef<number>();
  const root = useRef<HTMLDivElement>(null);
  const still = usePrefersReducedMotion() || reduceMotion;
  const total = INTRO_SCENES.length;
  const last = index === total - 1;

  useEffect(() => {
    if (!open) return;
    setIndex(0);
    setLeaving(false);
    setVisit((v) => v + 1);
    root.current?.focus();
  }, [open]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const go = useCallback(
    (next: number) => {
      if (next < 0 || next >= total || leaving) return;
      setDir(next >= index ? 1 : -1);
      if (still) {
        setIndex(next);
        setVisit((v) => v + 1);
        return;
      }
      setLeaving(true);
      timer.current = window.setTimeout(() => {
        setIndex(next);
        setVisit((v) => v + 1);
        setLeaving(false);
      }, EXIT_MS);
    },
    [index, leaving, still, total],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSkip();
      else if (e.key === 'ArrowRight' && !last) go(index + 1);
      else if (e.key === 'ArrowLeft') go(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onSkip, go, index, last]);

  // Each new screen starts at the top (matters on short phones).
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [index]);

  if (!open) return null;
  const scene = INTRO_SCENES[index];
  const Scene = scene.Component;

  return (
    <div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Introduction to Paradox Grid"
      className="fixed inset-0 z-[60] flex animate-fadein flex-col bg-cine-night text-cine-ivory outline-none"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 70% 55% at 50% 0%, rgba(198,168,106,0.09), transparent 70%), radial-gradient(ellipse 120% 90% at 50% 50%, transparent 55%, rgba(0,0,0,0.45) 100%)',
      }}
    >
      {/* top bar */}
      <header className="mx-auto w-full max-w-5xl px-5 pt-4 sm:px-8 sm:pt-6">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2.5">
            <Logo />
            <span className="font-display text-[15px] font-semibold tracking-[0.12em] text-cine-ivory/90">PARADOX GRID</span>
          </span>
          <button
            type="button"
            onClick={onSkip}
            className="rounded-full px-3 py-2 text-[15px] text-cine-ivory/60 transition hover:bg-cine-ivory/5 hover:text-cine-ivory"
          >
            Skip introduction
          </button>
        </div>
        {/* progress */}
        <div className="mt-4 flex gap-1.5" aria-hidden="true">
          {INTRO_SCENES.map((s, i) => (
            <span key={s.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-cine-ivory/10">
              <span
                className="block h-full origin-left rounded-full bg-cine-gold transition-transform duration-700 ease-out"
                style={{ transform: `scaleX(${i <= index ? 1 : 0})` }}
              />
            </span>
          ))}
        </div>
      </header>

      {/* screen */}
      <div ref={scroller} className="flex flex-1 overflow-y-auto overflow-x-hidden">
        <main className="mx-auto my-auto w-full max-w-5xl px-5 py-6 sm:px-8 sm:py-10">
          <div
            key={`${scene.id}-${visit}`}
            className={leaving ? 'intro-scene-out' : 'intro-scene-in'}
            style={{ ['--intro-dir' as string]: dir } as CSSProperties}
          >
            <Scene onReplay={() => go(0)} />
          </div>
        </main>
      </div>
      <p className="sr-only" aria-live="polite">
        Screen {index + 1} of {total}: {scene.label}
      </p>

      {/* navigation */}
      <footer className="border-t border-cine-ivory/10 bg-cine-night/80 backdrop-blur">
        <nav className="mx-auto grid w-full max-w-5xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-5 py-4 sm:px-8 sm:py-5" aria-label="Introduction">
          <div>
            <button
              type="button"
              onClick={() => go(index - 1)}
              className={`inline-flex h-12 items-center gap-2 rounded-full border border-cine-ivory/20 px-4 text-[15px] text-cine-ivory/85 transition hover:border-cine-ivory/40 hover:text-cine-ivory sm:px-5 ${
                index === 0 ? 'invisible' : ''
              }`}
              aria-hidden={index === 0}
              tabIndex={index === 0 ? -1 : 0}
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          </div>

          <div className="text-center">
            <div className="font-display text-[17px] tabular-nums tracking-[0.12em] text-cine-ivory">
              {pad(index + 1)} <span className="text-cine-ivory/35">/ {pad(total)}</span>
            </div>
            <div className="mt-0.5 hidden text-[12px] uppercase tracking-[0.2em] text-cine-ivory/45 sm:block">{scene.label}</div>
          </div>

          <div className="flex justify-end">
            {last ? (
              <button
                type="button"
                onClick={onContinue}
                className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-cine-gold px-5 text-[15px] font-semibold tracking-[0.08em] text-cine-night shadow-[0_0_32px_-8px_rgba(198,168,106,0.7)] transition hover:brightness-110 sm:px-7"
              >
                LET’S PLAY <Play className="hidden h-4 w-4 min-[400px]:block" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => go(index + 1)}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-cine-ivory px-5 text-[15px] font-medium text-cine-night transition hover:bg-white sm:px-7"
              >
                Next <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </nav>
      </footer>
    </div>
  );
}
