import { Check, X } from 'lucide-react';
import { formatNumber, formatTime } from '../utils/dateUtils';
import { summarise, type Statistics } from '../utils/statistics';
import { Modal } from './Modal';

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="rounded-xl border border-ink-700 bg-ink-900/50 px-3 py-3 text-center">
      <div className="font-display text-2xl tabular-nums">{value}</div>
      <div className="mt-0.5 text-[11px] leading-tight text-paper-mute">{label}</div>
    </div>
  );
}

export function StatisticsModal({ open, onClose, stats }: { open: boolean; onClose: () => void; stats: Statistics }) {
  const s = summarise(stats);
  const daily = Object.values(stats.daily).sort((a, b) => (b.dateKey ?? '').localeCompare(a.dateKey ?? '')).slice(0, 14);
  return (
    <Modal open={open} onClose={onClose} title="Statistics">
      <div className="grid grid-cols-4 gap-2">
        <Stat value={s.played} label="Played" />
        <Stat value={s.won} label="Completed" />
        <Stat value={`${s.winPct}%`} label="Win rate" />
        <Stat value={s.currentStreak} label="Streak" />
      </div>
      <div className="mt-2 grid grid-cols-4 gap-2">
        <Stat value={s.bestStreak} label="Best streak" />
        <Stat value={s.won ? formatTime(s.avgTimeMs) : '—'} label="Avg time" />
        <Stat value={s.played ? s.avgMistakes.toFixed(1) : '—'} label="Avg mistakes" />
        <Stat value={s.played ? s.avgClues.toFixed(1) : '—'} label="Avg clues" />
      </div>
      <div className="label mb-2 mt-5">Daily challenge history</div>
      {daily.length === 0 ? (
        <p className="text-sm text-paper-mute">No daily challenges finished yet.</p>
      ) : (
        <ul className="divide-y divide-ink-700 rounded-xl border border-ink-700">
          {daily.map((d) => (
            <li key={d.dateKey} className="flex items-center gap-3 px-3 py-2 text-sm">
              <span className={d.won ? 'text-knight' : 'text-knave'}>{d.won ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}</span>
              <span className="font-mono text-paper-dim">{d.dailyNumber ? formatNumber(d.dailyNumber) : ''}</span>
              <span className="text-paper-mute">{d.dateKey}</span>
              <span className="ml-auto tabular-nums text-paper-dim">
                {d.won ? formatTime(d.timeMs) : 'failed'} · {d.mistakes}✕ · {d.clues} clues
              </span>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
