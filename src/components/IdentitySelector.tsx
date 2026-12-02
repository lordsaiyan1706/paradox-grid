import { CircleHelp, Crown, Drama } from 'lucide-react';
import type { Mark } from '../engine/gameLogic';

const OPTIONS: { mark: Mark; label: string; key: string; Icon: typeof Crown; on: string }[] = [
  { mark: 'K', label: 'Knight', key: 'K', Icon: Crown, on: 'border-knight bg-knight/15 text-knight' },
  { mark: 'N', label: 'Knave', key: 'N', Icon: Drama, on: 'border-knave bg-knave/15 text-knave' },
  { mark: null, label: 'Unknown', key: 'U', Icon: CircleHelp, on: 'border-paper-mute bg-ink-700 text-paper' },
];

export function IdentitySelector({
  value,
  disabled,
  onChange,
}: {
  value: Mark;
  disabled?: boolean;
  onChange: (m: Mark) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Mark identity">
      {OPTIONS.map(({ mark, label, key, Icon, on }) => {
        const active = value === mark;
        return (
          <button
            key={label}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(mark)}
            className={[
              'flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-medium transition disabled:cursor-not-allowed',
              disabled && !active ? 'opacity-40' : '',
              active ? on : 'border-ink-600 text-paper-dim hover:border-ink-500 hover:text-paper',
            ].join(' ')}
          >
            <Icon className="h-4 w-4" />
            <span>
              {label} <kbd className="ml-0.5 hidden font-mono text-[10px] opacity-50 sm:inline">{key}</kbd>
            </span>
          </button>
        );
      })}
    </div>
  );
}
