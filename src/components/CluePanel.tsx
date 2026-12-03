import { Eye, Lock, MessageSquareQuote } from 'lucide-react';
import type { GameState, Mark } from '../engine/gameLogic';
import { coord } from '../engine/grid';
import type { Puzzle } from '../engine/types';
import { CharacterAvatar } from './CharacterAvatar';
import { IdentitySelector } from './IdentitySelector';
import { MarkIcon } from './CharacterCell';

interface Props {
  puzzle: Puzzle;
  state: GameState;
  selected: number | null;
  variants: number[];
  onReveal: (i: number) => void;
  onMark: (i: number, m: Mark) => void;
  onSelect: (i: number) => void;
  /** First-game guidance: which part of the panel to highlight. */
  spotlight?: 'statement' | 'identity' | null;
}

export function CluePanel({ puzzle, state, selected, variants, onReveal, onMark, onSelect, spotlight = null }: Props) {
  const over = state.status !== 'playing';
  const revealedList = state.revealOrder.filter((i) => state.revealed[i]);

  return (
    <div className="card flex flex-col gap-4 p-4 sm:p-5">
      {selected === null ? (
        <div className="flex items-center gap-3 py-2 text-sm text-paper-dim">
          <MessageSquareQuote className="h-5 w-5 shrink-0 text-gold" />
          Select a character to read or reveal their statement.
        </div>
      ) : (
        <div className="animate-fadein" key={selected}>
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-ink-700 bg-ink-800 text-paper/50">
              <CharacterAvatar variant={variants[selected]} className="h-9 w-9" />
            </span>
            <div className="min-w-0">
              <div className="label">Character</div>
              <div className="font-display text-xl leading-tight">{coord(selected)}</div>
            </div>
            {state.confirmed[selected] && (
              <span className="ml-auto flex items-center gap-1 rounded-full border border-ink-600 px-2 py-1 text-[11px] text-paper-dim">
                <Lock className="h-3 w-3" /> Confirmed
              </span>
            )}
          </div>

          {state.revealed[selected] || over ? (
            <blockquote
              className={`relative rounded-xl border border-gold/40 bg-gold-deep/60 px-4 py-3.5 font-display text-[17px] leading-snug text-paper ${
                spotlight === 'statement' ? 'guide-spot' : ''
              }`}
              data-guide-active={spotlight === 'statement' || undefined}
            >
              <span className="absolute -top-2 left-3 bg-ink-850 px-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold">
                Statement
              </span>
              “{puzzle.statements[selected].text}”
              {over && (
                <span className={`mt-2 block font-sans text-xs ${puzzle.solution[selected] === 1 ? 'text-knight' : 'text-knave'}`}>
                  {coord(selected)} was {puzzle.solution[selected] === 1 ? 'a Knight — this is true.' : 'a Knave — this is false.'}
                </span>
              )}
            </blockquote>
          ) : (
            <div className="rounded-xl border border-dashed border-ink-600 px-4 py-3.5">
              <p className="mb-3 text-sm text-paper-dim">This character's statement is still hidden. Revealing it shows what they say, not who they are.</p>
              <button type="button" className="btn-gold w-full" disabled={over} onClick={() => onReveal(selected)}>
                <Eye className="h-4 w-4" /> Reveal their statement <span className="text-xs opacity-70">(+1 clue)</span>
              </button>
            </div>
          )}

          <div
            className={`mt-4 ${spotlight === 'identity' ? 'guide-spot p-1.5' : ''}`}
            data-guide-active={spotlight === 'identity' || undefined}
          >
            <div className="label mb-2">Your conclusion</div>
            <IdentitySelector
              value={state.marks[selected]}
              disabled={over || state.confirmed[selected]}
              onChange={(m) => onMark(selected, m)}
            />
          </div>
        </div>
      )}

      <div className="border-t border-ink-700 pt-3">
        <div className="label mb-2 flex items-center justify-between">
          <span>Revealed statements</span>
          <span className="font-mono normal-case tracking-normal">{revealedList.length}/16</span>
        </div>
        <ul className="flex max-h-56 flex-col gap-1 overflow-y-auto pr-1 lg:max-h-72">
          {revealedList.map((i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => onSelect(i)}
                className={[
                  'flex w-full items-start gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13px] leading-snug transition',
                  i === selected ? 'bg-ink-700 text-paper' : 'text-paper-dim hover:bg-ink-800 hover:text-paper',
                ].join(' ')}
              >
                <span className="mt-px w-6 shrink-0 font-mono text-[11px] text-gold">{coord(i)}</span>
                <span className="flex-1">{puzzle.statements[i].text}</span>
                {state.marks[i] && (
                  <span className={state.marks[i] === 'K' ? 'text-knight' : 'text-knave'}>
                    <MarkIcon mark={state.marks[i]} className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
