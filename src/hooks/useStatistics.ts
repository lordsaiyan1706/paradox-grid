import { useCallback, useState } from 'react';
import { KEYS, load, save } from '../utils/storage';
import { emptyStatistics, recordGame, type GameRecord, type Statistics } from '../utils/statistics';

export function useStatistics() {
  const [stats, setStats] = useState<Statistics>(() => ({ ...emptyStatistics(), ...load(KEYS.stats, emptyStatistics()) }));

  const record = useCallback((r: GameRecord) => {
    setStats((prev) => {
      const next = recordGame(prev, r);
      save(KEYS.stats, next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    const fresh = emptyStatistics();
    save(KEYS.stats, fresh);
    setStats(fresh);
  }, []);

  return { stats, record, reset };
}
