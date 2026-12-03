import { Crown, Drama, Lock, MessageSquareQuote, X } from 'lucide-react';
import type { Mark } from '../engine/gameLogic';
import { coord } from '../engine/grid';
import { CharacterAvatar } from './CharacterAvatar';

export interface CellView {
  index: number;
  variant: number;
  revealed: boolean;
  mark: Mark;
  confirmed: boolean;
  selected: boolean;
  /** Referenced by the selected statement (gold outline). */
  referenced: boolean;
  /** Highlighted by an active hint. */
  hinted: boolean;
  /** Was wrong in the latest check (shake). */
  wrong: boolean;
  /** Just confirmed in the latest check (glow). */
  justConfirmed: boolean;
  /** Game over: true identity (null while playing). */
  truth: 'K' | 'N' | null;
  /** Celebrate (victory wave). */
  celebrate: boolean;
  checkSeq: number;
  /** First-game guidance points at this cell. */
  spotlight?: boolean;
  /** What a tap would do with the current tool (shown faintly on hover). */
  preview?: 'reveal' | 'K' | 'N' | null;
}

export function MarkIcon({ mark, className = 'h-4 w-4' }: { mark: Mark; className?: string }) {
  if (mark === 'K') return <Crown className={className} strokeWidth={2} />;
  if (mark === 'N') return <Drama className={className} strokeWidth={2} />;
  return null;
}

export function CharacterCell({ cell, onClick }: { cell: CellView; onClick: (i: number) => void }) {
  const shown: Mark = cell.truth ?? cell.mark;
  const tone =
    shown === 'K'
      ? 'border-knight/60 bg-knight-deep/70 text-knight'
      : shown === 'N'
        ? 'border-knave/60 bg-knave-deep/70 text-knave'
        : 'border-ink-700 bg-ink-850 text-paper-mute';
  const solid = cell.confirmed ? (shown === 'K' ? 'border-knight' : 'border-knave') : '';
  const missed = cell.truth !== null && cell.truth !== cell.mark && !cell.confirmed;
  const label = `${coord(cell.index)}: ${cell.revealed ? 'statement revealed' : 'statement hidden'}, marked ${
    cell.mark === 'K' ? 'Knight' : cell.mark === 'N' ? 'Knave' : 'unknown'
  }${cell.confirmed ? ', confirmed' : ''}`;

  return (
    <button
      type="button"
      onClick={() => onClick(cell.index)}
      aria-label={label}
      aria-pressed={cell.selected}
      style={cell.celebrate ? { animationDelay: `${(Math.floor(cell.index / 4) + (cell.index % 4)) * 70}ms` } : undefined}
      className={[
        'group relative aspect-square w-full overflow-hidden rounded-xl border transition-all duration-200',
        'hover:-translate-y-px hover:border-ink-500',
        tone,
        solid,
        cell.selected ? 'ring-2 ring-paper/90 ring-offset-2 ring-offset-ink-900' : '',
        cell.referenced && !cell.selected ? 'outline outline-2 outline-offset-1 outline-gold/80' : '',
        cell.hinted && !cell.selected ? 'outline-dashed outline-2 outline-offset-1 outline-gold' : '',
        cell.wrong ? 'animate-shake border-knave' : '',
        cell.justConfirmed || cell.celebrate ? 'animate-glow' : '',
        cell.truth !== null && missed ? 'opacity-90' : '',
        cell.spotlight ? 'guide-spot' : '',
      ].join(' ')}
      data-guide-active={cell.spotlight || undefined}
    >
      {/* coordinate */}
      <span className="absolute left-1.5 top-1 font-mono text-[10px] font-medium tracking-wide text-paper-mute sm:left-2 sm:top-1.5 sm:text-[11px]">
        {coord(cell.index)}
      </span>

      {/* mark badge */}
      <span className="absolute right-1 top-1 sm:right-1.5 sm:top-1.5">
        {cell.confirmed ? (
          <span className="flex items-center gap-0.5">
            <Lock className="h-2.5 w-2.5 opacity-70" />
            <MarkIcon mark={cell.mark} className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </span>
        ) : shown ? (
          <MarkIcon mark={shown} className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        ) : cell.preview === 'K' || cell.preview === 'N' ? (
          <span className={`block opacity-0 transition-opacity group-hover:opacity-60 ${cell.preview === 'K' ? 'text-knight' : 'text-knave'}`}>
            <MarkIcon mark={cell.preview} className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </span>
        ) : null}
      </span>

      <CharacterAvatar
        variant={cell.variant}
        className={[
          'absolute left-1/2 top-[54%] h-[62%] w-[62%] -translate-x-1/2 -translate-y-1/2 transition-colors',
          shown === null ? 'text-paper/25 group-hover:text-paper/40' : '',
        ].join(' ')}
      />

      {/* revealed-statement indicator */}
      {cell.revealed ? (
        <span className="absolute bottom-1 left-1 rounded-md bg-gold/15 p-0.5 text-gold sm:bottom-1.5 sm:left-1.5">
          <MessageSquareQuote className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        </span>
      ) : (
        cell.preview === 'reveal' && (
          <span className="absolute bottom-1 left-1 rounded-md p-0.5 text-gold opacity-0 transition-opacity group-hover:opacity-70 sm:bottom-1.5 sm:left-1.5">
            <MessageSquareQuote className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          </span>
        )
      )}

      {/* game-over: player had this one wrong or blank */}
      {missed && (
        <span className="absolute bottom-1 right-1 rounded-md bg-ink-900/70 p-0.5 text-paper-dim sm:bottom-1.5 sm:right-1.5" title="Not identified">
          <X className="h-3 w-3" />
        </span>
      )}
    </button>
  );
}
