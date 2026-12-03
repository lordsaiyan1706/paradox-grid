import { CheckCheck, Compass, Crown, MessageSquareQuote, PartyPopper, X } from 'lucide-react';
import type { GuideStage } from '../../onboarding/onboardingState';

const TIPS: Record<Exclude<GuideStage, 'done'>, { step: number; Icon: typeof Crown; text: string }> = {
  reveal: { step: 1, Icon: Compass, text: 'Start by selecting a hidden character to reveal their statement.' },
  read: { step: 2, Icon: MessageSquareQuote, text: 'Now read their statement and use logic to figure out whether they are a Knight or Knave.' },
  mark: { step: 3, Icon: Crown, text: 'Think you’ve figured out their identity? Mark them as a Knight or Knave.' },
  check: { step: 4, Icon: CheckCheck, text: 'Ready? Check your answers to confirm your deductions.' },
  great: { step: 5, Icon: PartyPopper, text: 'Great! You’re getting the hang of it. Keep using the statements and grid rules to solve the board.' },
};

const SUB: Partial<Record<GuideStage, string>> = {
  reveal: 'The glowing character is a good first choice. Make sure the Reveal tool is selected.',
  read: 'Not sure yet? That’s normal. Combine it with the other statements and the two-of-each rule.',
  mark: 'Use the Knight / Knave buttons, or switch the tool bar to Knight or Knave and tap the character.',
  check: 'Only marked characters are checked. Unmarked ones are never penalised.',
};

/**
 * A single, dismissible tip shown during the player's first real game.
 * On phones and tablets it is fixed to the bottom of the screen so it stays visible
 * while the highlighted control scrolls into view; on desktop it sits at the top of
 * the side panel, next to the controls it talks about.
 */
export function FirstGameGuide({
  stage,
  retry,
  onNext,
  onSkip,
}: {
  stage: GuideStage;
  retry: boolean;
  onNext: () => void;
  onSkip: () => void;
}) {
  if (stage === 'done') return null;
  const tip = TIPS[stage];
  const great = stage === 'great';
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-3 sm:pb-5 lg:pointer-events-auto lg:static lg:z-auto lg:block lg:p-0">
      <div
        key={`${stage}-${retry}`}
        role="status"
        aria-live="polite"
        className={`pointer-events-auto w-full max-w-md animate-rise rounded-2xl border bg-ink-850/95 p-3.5 shadow-2xl backdrop-blur lg:max-w-none lg:shadow-none ${
          great ? 'border-knight/60' : 'border-gold/50'
        }`}
      >
        <div className="flex items-start gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
              great ? 'border-knight/50 bg-knight/10 text-knight' : 'border-gold/40 bg-gold-deep text-gold'
            }`}
          >
            <tip.Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="label mb-0.5 text-gold/90">{great ? 'First deduction confirmed' : `First game · tip ${tip.step} of 4`}</div>
            {retry && stage === 'mark' && (
              <p className="mb-1 text-[13px] text-knave">That mark wasn’t right, and it cost one mistake. Reread the statement and try again.</p>
            )}
            <p className="text-[14px] leading-snug text-paper">{tip.text}</p>
            {SUB[stage] && <p className="mt-1 text-[12px] leading-snug text-paper-mute">{SUB[stage]}</p>}
          </div>
          <button type="button" className="icon-btn -mr-1 -mt-1 h-8 w-8" onClick={onSkip} aria-label="Hide first-game tips">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-2.5 flex items-center justify-end gap-2">
          {!great && (
            <button type="button" className="rounded-lg px-2.5 py-1.5 text-xs text-paper-mute transition hover:text-paper" onClick={onSkip}>
              Skip tips
            </button>
          )}
          {(stage === 'read' || great) && (
            <button type="button" className="btn-gold px-3 py-1.5 text-xs" onClick={onNext}>
              {great ? 'Keep playing' : 'Got it'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
