import { useCallback, useState } from 'react';
import { resolveProgress, type OnboardingProgress } from '../onboarding/onboardingState';
import { KEYS, load, save } from '../utils/storage';

function isReturningPlayer(): boolean {
  if (load(KEYS.seenTutorial, false)) return true;
  if (load<{ played?: number } | null>(KEYS.stats, null)?.played) return true;
  if (load(KEYS.practice, null)) return true;
  return false;
}

/** Persistent onboarding progress (introduction, tutorial, first-game tips). */
export function useOnboarding() {
  const [progress, setProgress] = useState<OnboardingProgress>(() => {
    const p = resolveProgress(load<Partial<OnboardingProgress> | null>(KEYS.onboarding, null), isReturningPlayer());
    save(KEYS.onboarding, p); // pin the decision so later stats can't reclassify a new player
    return p;
  });

  const update = useCallback((patch: Partial<OnboardingProgress>) => {
    setProgress((prev) => {
      const next = { ...prev, ...patch };
      save(KEYS.onboarding, next);
      if (next.tutorialDone) save(KEYS.seenTutorial, true);
      return next;
    });
  }, []);

  return { progress, update };
}
