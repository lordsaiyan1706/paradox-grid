import { ResolvingPortrait, SceneHeading, SpeechBubble, Step, at } from '../primitives';

const STEP1 = 900;
const STEP2 = 2000;
const STEP3 = 3100;

/** 03 · Think before you believe: one deduction, one step at a time. */
export function SceneLogic() {
  return (
    <div className="grid items-center gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.05fr]">
      <div className="lg:col-start-1 lg:row-start-1">
        <SceneHeading align="responsive" title="FOLLOW THE LOGIC." sub="Use what characters say to discover who they really are." />
      </div>

      {/* visual: A1 → A2 */}
      <div className="flex flex-col items-center lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="self-start pl-2 sm:pl-4">
          <SpeechBubble speaker="A1" text="A2 is a Knave." start={200} perChar={30} />
        </div>
        <div className="mt-4 flex items-center">
          <div className="flex flex-col items-center">
            <ResolvingPortrait variant={3} tone="knight" delay={STEP1} tag="A1" />
            <span className="intro-fade mt-3 whitespace-nowrap text-[12px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.2em] text-cine-sage" style={at(STEP1)}>
              Assumed Knight
            </span>
          </div>
          <svg viewBox="0 0 80 24" className="mx-2 -mt-8 h-6 w-14 text-cine-gold sm:mx-4 sm:w-24" aria-hidden="true">
            <path d="M4 12 H70" pathLength={100} className="intro-draw" style={at(STEP2)} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M64 6 L72 12 L64 18" className="intro-fade" style={at(STEP2 + 650)} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="flex flex-col items-center">
            <ResolvingPortrait variant={1} tone="knave" delay={STEP3} tag="A2" />
            <span className="intro-fade mt-3 whitespace-nowrap text-[12px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.2em] text-cine-rose" style={at(STEP3)}>
              Must be Knave
            </span>
          </div>
        </div>
      </div>

      {/* reasoning */}
      <ol className="mx-auto flex max-w-md flex-col gap-4 lg:col-start-1 lg:row-start-2 lg:mx-0">
        <Step n={1} delay={STEP1} tone="sage">
          Assume <span className="text-cine-sage">A1 is a Knight</span>.
        </Step>
        <Step n={2} delay={STEP2}>
          A Knight always tells the truth.
          <span className="block text-[15px] text-cine-ivory/60">So “A2 is a Knave” must be true.</span>
        </Step>
        <Step n={3} delay={STEP3} tone="rose">
          Therefore, <span className="text-cine-rose">A2 must be a Knave</span>.
        </Step>
      </ol>
    </div>
  );
}
