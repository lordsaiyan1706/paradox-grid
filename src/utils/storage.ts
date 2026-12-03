/** Safe, namespaced JSON LocalStorage helpers (no-ops when storage is unavailable). */
const PREFIX = 'paradox-grid:';

export const KEYS = {
  stats: 'stats',
  settings: 'settings',
  practice: 'practice-game',
  practicePuzzle: 'practice-puzzle',
  dailyGame: (dateKey: string) => `daily-game:${dateKey}`,
  dailyPuzzle: (dateKey: string) => `daily-puzzle:${dateKey}`,
  /** Legacy flag from before guided onboarding; still written so older builds stay quiet. */
  seenTutorial: 'seen-tutorial',
  onboarding: 'onboarding',
};

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: ignore */
  }
}

export function remove(key: string): void {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignore */
  }
}
