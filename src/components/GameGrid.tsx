import { ROW_LABELS } from '../engine/grid';
import { CharacterCell, type CellView } from './CharacterCell';

export function GameGrid({ cells, onCellClick }: { cells: CellView[]; onCellClick: (i: number) => void }) {
  return (
    <div className="mx-auto w-full max-w-[520px]" role="grid" aria-label="Paradox grid, 4 by 4">
      <div className="grid grid-cols-[18px_repeat(4,minmax(0,1fr))] gap-1.5 sm:grid-cols-[22px_repeat(4,minmax(0,1fr))] sm:gap-2.5">
        <span />
        {[1, 2, 3, 4].map((c) => (
          <span key={c} className="pb-0.5 text-center font-mono text-[11px] text-paper-mute">
            {c}
          </span>
        ))}
        {[0, 1, 2, 3].map((r) => (
          <div key={r} className="contents" role="row">
            <span className="flex items-center justify-center font-mono text-[11px] text-paper-mute">{ROW_LABELS[r]}</span>
            {cells.slice(r * 4, r * 4 + 4).map((cell) => (
              <CharacterCell
                key={cell.wrong || cell.justConfirmed ? `${cell.index}-${cell.checkSeq}` : cell.index} cell={cell} onClick={onCellClick} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
