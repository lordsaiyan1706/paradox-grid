import { CheckCheck, Lock, MessageSquareQuote, RotateCcw } from 'lucide-react';
import { CharacterAvatar } from '../../../CharacterAvatar';
import { CrownMark, SceneHeading, Step, at } from '../primitives';

const DEMO = 5; // B2
const T_REVEAL = 800;
const T_MARK = 1900;
const T_CHECK = 3000;
const T_FINAL = 4000;
const ROWS = 'ABCD';

/** 05 · Your turn: the three actions, demonstrated on one character. */
export function SceneYourTurn({ onReplay }: { onReplay: () => void }) {
  return (
    <div className="flex flex-col items-center">
      <SceneHeading title="THE TRUTH IS YOURS TO FIND." sub="Reveal statements. Make deductions. Identify everyone." />

      <div className="mt-5 flex flex-col items-center gap-5 sm:mt-8 sm:gap-7 lg:flex-row lg:gap-20">
        <div className="intro-pop grid grid-cols-4 gap-1.5 sm:gap-2" style={{ ...at(300), ['--cell' as string]: 'clamp(42px, 11.5vw, 62px)' }} aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => {
            const demo = i === DEMO;
            return (
              <div key={i} className="relative" style={{ width: 'var(--cell)', height: 'var(--cell)' }}>
                <div className={`absolute inset-0 overflow-hidden rounded-lg border bg-cine-slate/60 ${demo ? 'border-cine-ivory/30' : 'border-cine-ivory/10'}`}>
                  <span className="absolute left-1 top-0.5 font-mono text-[10px] text-cine-ivory/35">
                    {ROWS[Math.floor(i / 4)]}
                    {(i % 4) + 1}
                  </span>
                  <CharacterAvatar variant={(i * 5) % 7} className="absolute bottom-0 left-1/2 h-[78%] w-[78%] -translate-x-1/2 text-cine-ivory/25" />
                </div>
                {demo && (
                  <>
                    {/* 1 · revealed: gold ring + speech mark */}
                    <div className="intro-fade absolute inset-0 rounded-lg ring-2 ring-cine-gold ring-offset-2 ring-offset-cine-night" style={at(T_REVEAL)}>
                      <span className="absolute bottom-1 left-1 text-cine-gold">
                        <MessageSquareQuote className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    {/* 2 · marked Knight */}
                    <div className="intro-fade absolute inset-0 overflow-hidden rounded-lg border border-cine-sage/70 bg-[#1d2a25]" style={at(T_MARK)}>
                      <CharacterAvatar variant={(i * 5) % 7} className="absolute bottom-0 left-1/2 h-[78%] w-[78%] -translate-x-1/2 text-cine-sage/85" />
                      <CrownMark className="absolute right-1 top-1 h-2.5 w-4 text-cine-sage" />
                      <span className="absolute bottom-1 left-1 text-cine-gold">
                        <MessageSquareQuote className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    {/* 3 · checked: locked in */}
                    <div className="intro-fade pg-success absolute inset-0 rounded-lg" style={at(T_CHECK)}>
                      <span className="absolute -bottom-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-cine-sage text-cine-night">
                        <Lock className="h-3 w-3" />
                      </span>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        <ol className="flex max-w-sm flex-col gap-3 sm:gap-4">
          <Step n={<MessageSquareQuote className="h-4 w-4" />} delay={T_REVEAL}>
            <span className="text-cine-ivory">Reveal</span> a character to read their statement.
          </Step>
          <Step n={<CrownMark className="h-3 w-5" />} delay={T_MARK} tone="sage">
            <span className="text-cine-ivory">Mark</span> them as Knight or Knave.
          </Step>
          <Step n={<CheckCheck className="h-4 w-4" />} delay={T_CHECK}>
            <span className="text-cine-ivory">Check</span> your answers. Correct marks lock in.
          </Step>
        </ol>
      </div>

      <p className="intro-rise mt-5 max-w-lg text-center font-display text-[19px] italic leading-snug text-cine-gold sm:mt-8 sm:text-2xl" style={at(T_FINAL)}>
        Sixteen characters. Hidden identities. One logical solution.
      </p>
      <button
        type="button"
        onClick={onReplay}
        className="intro-fade mt-1 inline-flex sm:mt-2 items-center gap-2 rounded-full px-4 py-2.5 text-[15px] text-cine-ivory/70 transition hover:bg-cine-ivory/5 hover:text-cine-ivory"
        style={at(T_FINAL + 300)}
      >
        <RotateCcw className="h-4 w-4" /> Replay introduction
      </button>
    </div>
  );
}
