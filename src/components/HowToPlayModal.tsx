import { Crown, Drama, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import type { Mark } from '../engine/gameLogic';
import { CharacterAvatar } from './CharacterAvatar';
import { MarkIcon } from './CharacterCell';
import { Modal } from './Modal';

const RULES: [string, string][] = [
  ['Knights always tell the truth.', 'Whatever a Knight says is true.'],
  ['Knaves always lie.', 'Whatever a Knave says is false.'],
  ['Every row has two Knights and two Knaves.', ''],
  ['Every column has two Knights and two Knaves.', ''],
  ['Revealing a character shows their statement — not their identity.', 'You start with two statements. Reveal more when stuck; fewer reveals means a better score.'],
  ['Combine statements with the row and column rule to identify everyone.', 'Every puzzle is verified to be solvable by pure logic — no guessing required.'],
  ['Check your board to lock in deductions.', 'Correct marks are confirmed. Any wrong mark costs one of your three mistakes. Unmarked cells are never penalised.'],
];

const EXAMPLE = [
  { id: 'A1', text: 'A2 is a Knave.', truth: 'K' as Mark, variant: 3 },
  { id: 'A2', text: 'A1 and I are both Knights.', truth: 'N' as Mark, variant: 1 },
];

function TutorialExample() {
  const [marks, setMarks] = useState<Mark[]>([null, null]);
  const [checked, setChecked] = useState(false);
  const cycle = (i: number) => {
    setChecked(false);
    setMarks((m) => m.map((x, j) => (j === i ? (x === null ? 'K' : x === 'K' ? 'N' : null) : x)));
  };
  const allRight = marks.every((m, i) => m === EXAMPLE[i].truth);

  return (
    <div className="rounded-xl border border-ink-700 bg-ink-900/60 p-4">
      <div className="label mb-3">Try it — tap a character to cycle Knight / Knave / Unknown</div>
      <div className="grid gap-2 sm:grid-cols-2">
        {EXAMPLE.map((c, i) => {
          const m = marks[i];
          const tone = m === 'K' ? 'border-knight/70 text-knight' : m === 'N' ? 'border-knave/70 text-knave' : 'border-ink-600 text-paper/40';
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => cycle(i)}
              className={`flex items-center gap-3 rounded-xl border bg-ink-850 p-2.5 text-left transition ${tone}`}
            >
              <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-ink-800">
                <CharacterAvatar variant={c.variant} className="h-10 w-10" />
                <span className="absolute right-0.5 top-0.5">
                  <MarkIcon mark={m} className="h-3.5 w-3.5" />
                </span>
              </span>
              <span className="min-w-0">
                <span className="block font-mono text-[11px] text-gold">{c.id}</span>
                <span className="block font-display text-[15px] leading-snug text-paper">“{c.text}”</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button type="button" className="btn-primary py-2" onClick={() => setChecked(true)} disabled={marks.some((m) => m === null)}>
          Check
        </button>
        <button type="button" className="icon-btn" onClick={() => { setMarks([null, null]); setChecked(false); }} aria-label="Reset example">
          <RotateCcw className="h-4 w-4" />
        </button>
        {checked && (
          <span className={`text-sm ${allRight ? 'text-knight' : 'text-knave'}`}>{allRight ? 'Correct!' : 'Not quite — think it through again.'}</span>
        )}
      </div>
      {checked && allRight && (
        <p className="mt-3 animate-rise text-sm leading-relaxed text-paper-dim">
          If A2 were a Knight, A1 would be a Knight too — but then A1's claim “A2 is a Knave” would be a lie from a Knight. Impossible.
          So <span className="text-knave">A2 is a Knave</span>, which makes A1's statement true: <span className="text-knight">A1 is a Knight</span>.
          And A2's claim is indeed false, as a Knave's must be.
        </p>
      )}
    </div>
  );
}

export function HowToPlayModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="How to play" wide>
      <p className="mb-4 text-sm leading-relaxed text-paper-dim">
        Sixteen characters stand on a 4×4 grid. Each is either a{' '}
        <span className="inline-flex items-center gap-1 text-knight"><Crown className="h-3.5 w-3.5" />Knight</span> or a{' '}
        <span className="inline-flex items-center gap-1 text-knave"><Drama className="h-3.5 w-3.5" />Knave</span>. Identify every one of them.
      </p>
      <ol className="mb-5 space-y-2.5">
        {RULES.map(([title, sub], i) => (
          <li key={i} className="flex gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-ink-600 font-mono text-[11px] text-gold">
              {i + 1}
            </span>
            <span className="text-sm leading-relaxed">
              <span className="text-paper">{title}</span>
              {sub && <span className="block text-paper-mute">{sub}</span>}
            </span>
          </li>
        ))}
      </ol>
      <TutorialExample />
      <div className="mt-5 grid gap-2 text-xs text-paper-mute sm:grid-cols-2">
        <p><span className="text-paper-dim">Controls:</span> use the tool bar to choose what a click does — Inspect reveals/reads a statement, Knight/Knave paint a mark.</p>
        <p><span className="text-paper-dim">Keyboard:</span> arrows move, R reveals, K / N mark, U or Backspace clears, Enter checks the board.</p>
        <p><span className="text-paper-dim">Statements are about the real board</span>, not about your marks. “My neighbours” means the up-to-four orthogonally adjacent characters.</p>
        <p><span className="text-paper-dim">Coordinates:</span> rows A–D run top to bottom, columns 1–4 left to right.</p>
      </div>
    </Modal>
  );
}
