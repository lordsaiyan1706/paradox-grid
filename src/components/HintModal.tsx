import { Lightbulb } from 'lucide-react';
import type { Hint } from '../engine/hintGenerator';
import { Modal } from './Modal';

const LEVEL_NAMES = ['Direction', 'Where to look', 'The deduction'];

export function HintModal({
  open,
  onClose,
  hint,
  level,
  onMore,
}: {
  open: boolean;
  onClose: () => void;
  hint: Hint;
  level: number;
  onMore: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title={<span className="flex items-center gap-2"><Lightbulb className="h-4 w-4 text-gold" />Hint</span>}>
      <p className="mb-4 text-xs leading-relaxed text-paper-mute">
        Hints come straight from the solver's next logical step, using only the statements you've revealed and the cells you've confirmed.
        Each level costs 25 points.
      </p>
      <ol className="space-y-2.5">
        {hint.levels.slice(0, level).map((text, i) => (
          <li key={i} className="animate-rise rounded-xl border border-ink-700 bg-ink-900/50 px-4 py-3">
            <div className="label mb-1 text-gold/90">
              {i + 1}. {LEVEL_NAMES[i]}
            </div>
            <p className="text-sm leading-relaxed text-paper">{text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex gap-2">
        {level < 3 && (
          <button type="button" className="btn-gold flex-1" onClick={onMore}>
            {level === 0 ? 'Show a hint' : 'More specific'}
          </button>
        )}
        <button type="button" className="btn-ghost flex-1" onClick={onClose}>
          Back to the board
        </button>
      </div>
    </Modal>
  );
}
