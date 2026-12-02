import { useCallback, useState } from 'react';
import { KEYS, load, save } from '../utils/storage';

export interface Settings {
  /** Show the running timer during play. */
  showTimer: boolean;
  /** First click selects a hidden cell; revealing needs a second action. */
  confirmReveal: boolean;
  /** Turn off non-essential animation. */
  reduceMotion: boolean;
}

const DEFAULTS: Settings = { showTimer: true, confirmReveal: false, reduceMotion: false };

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => ({ ...DEFAULTS, ...load(KEYS.settings, DEFAULTS) }));
  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      save(KEYS.settings, next);
      return next;
    });
  }, []);
  return { settings, update };
}
