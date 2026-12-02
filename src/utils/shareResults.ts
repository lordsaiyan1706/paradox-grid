import { MAX_MISTAKES, cluesRevealed, type GameState } from '../engine/gameLogic';
import { formatNumber, formatTime } from './dateUtils';

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/**
 * Spoiler-free share text. The grid shows only WHICH statements were revealed
 * (🟨) versus deduced without reading them (⬛) — never identities or statements.
 */
export function buildShareText(s: GameState): string {
  const title =
    s.mode === 'daily' && s.dailyNumber ? `PARADOX GRID ${formatNumber(s.dailyNumber)}` : 'PARADOX GRID · Practice';
  const rows: string[] = [];
  for (let r = 0; r < 4; r++) {
    rows.push([0, 1, 2, 3].map((c) => (s.revealed[r * 4 + c] ? '🟨' : '⬛')).join(''));
  }
  const outcome = s.status === 'won' ? `Solved in ${formatTime(s.elapsedMs)}` : 'Not solved this time';
  return [
    `${title} · ${cap(s.difficulty)}`,
    ...rows,
    outcome,
    `Mistakes: ${s.mistakes}/${MAX_MISTAKES}`,
    `Clues revealed: ${cluesRevealed(s)}/16`,
    'Can you solve it?',
  ].join('\n');
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
