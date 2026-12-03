import { MessageSquareQuote } from 'lucide-react';
import { Portrait, SceneHeading, SpeechBubble, Unknown, at } from '../primitives';

/** 02 · Every character has something to say. */
export function SceneStatements() {
  return (
    <div className="grid items-center gap-x-16 gap-y-6 sm:gap-y-8 lg:grid-cols-[1.05fr_1fr]">
      <div className="lg:col-start-1 lg:row-start-1">
        <SceneHeading
          align="responsive"
          title="WORDS CAN REVEAL EVERYTHING."
          sub="Each character makes a statement. Your job is to decide whether it is true or false."
        />
      </div>

      {/* visual */}
      <div className="flex flex-col items-center lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="self-center pl-6 sm:pl-14">
          <SpeechBubble speaker="A1" text="A2 is a Knave." start={600} />
        </div>
        <div className="intro-pop mt-3 sm:mt-4" style={at(250)}>
          <Portrait variant={3} size="lg">
            <Unknown />
          </Portrait>
        </div>
        <div className="intro-fade mt-3 font-mono text-[14px] tracking-wider text-cine-ivory/60" style={at(400)}>
          A1 · identity unknown
        </div>
      </div>

      {/* explanation */}
      <div className="flex flex-col gap-6 lg:col-start-1 lg:row-start-2">
        <p className="intro-rise text-center text-[16px] leading-relaxed text-cine-ivory/85 sm:text-[17px] lg:text-left" style={at(1800)}>
          Remember: a <span className="text-cine-sage">Knight’s</span> statement is always true. A <span className="text-cine-rose">Knave’s</span> statement is always
          false.
        </p>
        <div className="intro-rise grid grid-cols-2 border-y border-cine-ivory/10" style={at(2300)}>
          <div className="flex flex-col gap-1.5 border-r border-cine-ivory/10 py-4 pr-4">
            <span className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-cine-gold">
              <MessageSquareQuote className="h-4 w-4" /> Revealed
            </span>
            <span className="text-[16px] text-cine-ivory/90">What they say</span>
          </div>
          <div className="flex flex-col gap-1.5 py-4 pl-4">
            <span className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-cine-ivory/60">
              <span className="font-display text-[15px] leading-none">?</span> Still hidden
            </span>
            <span className="text-[16px] text-cine-ivory/90">Who they really are</span>
          </div>
        </div>
      </div>
    </div>
  );
}
