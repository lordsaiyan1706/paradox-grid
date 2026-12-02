import { MAX_MISTAKES } from '../engine/gameLogic';

export function MistakeIndicator({ mistakes }: { mistakes: number }) {
  const left = MAX_MISTAKES - mistakes;
  return (
    <div className="flex items-center gap-2" aria-label={`${left} of ${MAX_MISTAKES} mistakes remaining`}>
      <div className="flex gap-1.5">
        {Array.from({ length: MAX_MISTAKES }, (_, i) => (
          <span
            key={i}
            className={[
              'h-2.5 w-2.5 rounded-full transition-colors duration-300',
              i < left ? 'bg-paper' : 'bg-knave/30 ring-1 ring-knave/60',
            ].join(' ')}
          />
        ))}
      </div>
    </div>
  );
}
