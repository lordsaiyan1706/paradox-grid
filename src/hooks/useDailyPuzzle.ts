import { useMemo, useState } from 'react';
import { getDailyPuzzle } from '../engine/dailyPuzzle';
import type { Puzzle } from '../engine/types';
import { dailyNumber, localDateKey } from '../utils/dateUtils';
import { KEYS, load, save } from '../utils/storage';

/**
 * Today's shared puzzle. The date key is frozen when the app loads, and the
 * generated puzzle is cached under that key, so the daily never changes mid-day
 * (even across reloads or app updates).
 */
export function useDailyPuzzle() {
  const [dateKey] = useState(() => localDateKey());
  const puzzle = useMemo<Puzzle>(() => {
    const cached = load<Puzzle | null>(KEYS.dailyPuzzle(dateKey), null);
    if (cached && cached.id === `daily-${dateKey}` && cached.statements?.length === 16) return cached;
    const p = getDailyPuzzle(dateKey);
    save(KEYS.dailyPuzzle(dateKey), p);
    return p;
  }, [dateKey]);
  return { dateKey, number: dailyNumber(dateKey), puzzle };
}
