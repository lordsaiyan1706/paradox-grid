import { CheckCheck, Lightbulb, PartyPopper, RotateCcw, Shuffle, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { Mark } from '../../engine/gameLogic';
import { TUTORIAL_EXAMPLES } from '../../onboarding/tutorialExamples';
import { CharacterAvatar } from '../CharacterAvatar';
import { MarkIcon } from '../CharacterCell';
import { IdentitySelector } from '../IdentitySelector';

/**
 * Two-character practice puzzle. Entirely local state: it never touches the
 * real game, mistakes, statistics or daily progress.
 */
export function TutorialPuzzle({ onSolved }: { onSolved?: () => void }) {
  const [exIndex, setExIndex] = useState(0);
  const [marks, setMarks] = useState<Mark[]>([null, null]);
  const [selected, setSelected] = useState<0 | 1>(0);
  const [result, setResult] = useState<'right' | 'wrong' | null>(null);
  const [explainRun, setExplainRun] = useState(0);
  const ex = TUTORIAL_EXAMPLES[exIndex];

  const reset = (index = exIndex) => {
    setExIndex(index);
    setMarks([null, null]);
    setSelected(0);
    setResult(null);
  };

  const setMark = (m: Mark) => {
    setResult(null);
    const next = marks.map((x, i) => (i === selected ? m : x));
    setMarks(next);
    // Move on to the other character once this one is marked.
    if (m !== null && next[1 - selected] === null) setSelected((1 - selected) as 0 | 1);
  };

  const check = () => {
    const right = marks.every((m, i) => m === (ex.answer[i] ? 'K' : 'N'));
    setResult(right ? 'right' : 'wrong');
    if (right) {
      setExplainRun((r) => r + 1);
      onSolved?.();
    }
  };

  const bothMarked = marks.every((m) => m !== null);
  const sel = ex.characters[selected];
  const instruction =
    result === 'right'
      ? null
      : bothMarked
        ? 'Both marked. Press Check when you’re ready.'
        : marks[selected] === null
          ? `Mark ${sel.id} as a Knight or a Knave below.`
          : `Now select ${ex.characters[1 - selected].id} and mark them too.`;

  return (
    <div className={`rounded-2xl border bg-ink-900/60 p-4 transition-colors ${result === 'right' ? 'pg-success border-knight/60' : 'border-ink-700'}`} key={`${ex.key}-${result === 'right' ? explainRun : 0}`}>
      <div className="mb-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
        <div className="label whitespace-nowrap">Example {exIndex + 1} of {TUTORIAL_EXAMPLES.length}</div>
        <div className="whitespace-nowrap text-[11px] text-paper-mute">Practice only · no score or mistakes</div>
      </div>
      <p className="mb-3 text-sm text-paper-dim">Who is the Knight and who is the Knave? Each one could be either.</p>

      <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Tutorial characters">
        {ex.characters.map((c, i) => {
          const m = marks[i];
          const tone = m === 'K' ? 'border-knight/70 text-knight' : m === 'N' ? 'border-knave/70 text-knave' : 'border-ink-600 text-paper/40';
          const isSel = selected === i;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={isSel}
              aria-label={`${c.id} says: ${c.text} Marked ${m === 'K' ? 'Knight' : m === 'N' ? 'Knave' : 'unknown'}.`}
              onClick={() => setSelected(i as 0 | 1)}
              className={[
                'flex items-center gap-3 rounded-xl border bg-ink-850 p-2.5 text-left transition',
                tone,
                isSel ? 'ring-2 ring-paper/90 ring-offset-2 ring-offset-ink-900' : 'hover:border-ink-500',
              ].join(' ')}
            >
              <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-ink-800">
                <CharacterAvatar variant={c.variant} className="h-10 w-10" />
                <span className="absolute right-0.5 top-0.5">
                  {m ? <MarkIcon mark={m} className="pg-stamp h-3.5 w-3.5" /> : <span className="font-display text-xs text-paper-mute">?</span>}
                </span>
              </span>
              <span className="min-w-0">
                <span className="block font-mono text-[11px] text-gold">{c.id} says</span>
                <span className="block font-display text-[15px] leading-snug text-paper">“{c.text}”</span>
              </span>
            </button>
          );
        })}
      </div>

      {result !== 'right' && (
        <div className="mt-3">
          <div className="label mb-2">Your conclusion for {sel.id}</div>
          <IdentitySelector value={marks[selected]} onChange={setMark} />
        </div>
      )}

      {instruction && <p className="mt-3 text-[13px] text-paper-mute" aria-live="polite">{instruction}</p>}

      {result === 'wrong' && (
        <div className="mt-3 animate-rise rounded-xl border border-knave/40 bg-knave/10 px-3.5 py-2.5 text-sm" role="status">
          <p className="text-knave">Not quite – think it through again.</p>
          <p className="mt-1 flex gap-2 text-paper-dim">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
            {ex.hint}
          </p>
        </div>
      )}

      {result === 'right' && (
        <div className="mt-3" role="status">
          <p className="flex animate-rise items-center gap-2 font-display text-lg text-knight">
            <PartyPopper className="h-5 w-5" /> Excellent! You’ve understood the basics.
          </p>
          <ol key={explainRun} className="mt-2 space-y-1.5">
            {ex.explanation.map((line, i) => (
              <li key={i} className="flex animate-rise gap-2.5 text-sm leading-relaxed text-paper-dim" style={{ animationDelay: `${250 + i * 450}ms` }}>
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-ink-600 font-mono text-[10px] text-gold">{i + 1}</span>
                <span>{line}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {result !== 'right' && (
          <button type="button" className="btn-primary py-2" onClick={check} disabled={!bothMarked}>
            <CheckCheck className="h-4 w-4" /> Check
          </button>
        )}
        {result === 'right' && (
          <button type="button" className="btn-ghost py-2" onClick={() => setExplainRun((r) => r + 1)}>
            <Sparkles className="h-4 w-4 text-gold" /> Replay explanation
          </button>
        )}
        <button type="button" className="btn-ghost py-2" onClick={() => reset()}>
          <RotateCcw className="h-4 w-4" /> Reset example
        </button>
        <button type="button" className="btn-ghost py-2" onClick={() => reset((exIndex + 1) % TUTORIAL_EXAMPLES.length)}>
          <Shuffle className="h-4 w-4" /> Try another example
        </button>
      </div>
    </div>
  );
}
