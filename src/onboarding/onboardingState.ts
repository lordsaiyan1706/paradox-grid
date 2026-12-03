/**
 * Onboarding progress and first-game guidance, as pure functions.
 * Kept free of React so the flow can be unit tested.
 */

export interface OnboardingProgress {
  /** The animated introduction was watched or skipped. */
  introSeen: boolean;
  /** The How to Play steps + mini-puzzle were finished or skipped. */
  tutorialDone: boolean;
  /** First-game contextual tips were completed or dismissed. */
  guideDone: boolean;
}

export const FRESH_PROGRESS: OnboardingProgress = { introSeen: false, tutorialDone: false, guideDone: false };
export const COMPLETE_PROGRESS: OnboardingProgress = { introSeen: true, tutorialDone: true, guideDone: true };

/**
 * Decide the starting progress. Players who used the app before onboarding
 * existed (legacy `seen-tutorial` flag, recorded games or a game in progress)
 * are treated as returning players and never pushed through it.
 */
export function resolveProgress(stored: Partial<OnboardingProgress> | null, returningPlayer: boolean): OnboardingProgress {
  if (stored && typeof stored === 'object') return { ...FRESH_PROGRESS, ...stored };
  return returningPlayer ? { ...COMPLETE_PROGRESS } : { ...FRESH_PROGRESS };
}

// ---------------------------------------------------------------------------
// First-game guidance
// ---------------------------------------------------------------------------

export type GuideStage = 'reveal' | 'read' | 'mark' | 'check' | 'great' | 'done';

export interface GuideSnapshot {
  status: 'playing' | 'won' | 'lost';
  revealedCount: number;
  pendingCount: number;
  confirmedCount: number;
  checkSeq: number;
  lastCheckConfirmed: number;
}

export interface GuideState {
  stage: GuideStage;
  /** The latest check confirmed nothing: the "mark" tip offers encouragement. */
  retry: boolean;
  /** Reveals present when the guide started; a new reveal moves the guide on. */
  baseReveals: number;
  /** Check sequence already handled. */
  seenSeq: number;
}

export function startGuide(s: GuideSnapshot): GuideState {
  const base = { retry: false, baseReveals: s.revealedCount, seenSeq: s.checkSeq };
  if (s.status !== 'playing' || s.confirmedCount > 0) return { ...base, stage: 'done' };
  if (s.pendingCount > 0) return { ...base, stage: 'check' };
  return { ...base, stage: 'reveal' };
}

/** Advance the guide in response to what the player actually did. */
export function advanceGuide(g: GuideState, s: GuideSnapshot): GuideState {
  if (g.stage === 'done') return g;
  if (s.status !== 'playing') return { ...g, stage: 'done' };

  // A new check happened.
  if (s.checkSeq > g.seenSeq) {
    const next = { ...g, seenSeq: s.checkSeq };
    if (s.lastCheckConfirmed > 0 || s.confirmedCount > 0) return { ...next, stage: 'great', retry: false };
    return { ...next, stage: 'mark', retry: true };
  }

  switch (g.stage) {
    case 'reveal':
      if (s.pendingCount > 0) return { ...g, stage: 'check' };
      if (s.revealedCount > g.baseReveals) return { ...g, stage: 'read' };
      return g;
    case 'read':
    case 'mark':
      return s.pendingCount > 0 ? { ...g, stage: 'check' } : g;
    case 'check':
      return s.pendingCount === 0 ? { ...g, stage: 'mark' } : g;
    default:
      return g;
  }
}

/** The player pressed "Got it" / "Next" on the current tip. */
export function acknowledgeGuide(g: GuideState): GuideState {
  switch (g.stage) {
    case 'reveal':
      return { ...g, stage: 'read' };
    case 'read':
      return { ...g, stage: 'mark' };
    case 'mark':
      return { ...g, stage: 'check' };
    case 'check':
    case 'great':
      return { ...g, stage: 'done' };
    default:
      return g;
  }
}
