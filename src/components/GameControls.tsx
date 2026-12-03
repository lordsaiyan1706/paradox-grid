import { CheckCheck, Crown, Drama, Eraser, Lightbulb, MessageSquareQuote } from 'lucide-react';

export type Tool = 'inspect' | 'K' | 'N' | 'erase';

const TOOLS: { id: Tool; label: string; Icon: typeof Crown; on: string; dot: string; help: string }[] = [
  {
    id: 'inspect',
    label: 'Reveal',
    Icon: MessageSquareQuote,
    on: 'bg-gold text-ink-900 shadow-[0_0_0_1px_rgba(214,173,92,0.6)]',
    dot: 'bg-gold',
    help: 'Tap a character to reveal or reread their statement. This never shows who they are.',
  },
  {
    id: 'K',
    label: 'Knight',
    Icon: Crown,
    on: 'bg-knight text-ink-900 shadow-[0_0_0_1px_rgba(116,176,141,0.6)]',
    dot: 'bg-knight',
    help: 'Tap a character to mark them as a Knight. Tap again to remove the mark.',
  },
  {
    id: 'N',
    label: 'Knave',
    Icon: Drama,
    on: 'bg-knave text-ink-900 shadow-[0_0_0_1px_rgba(207,113,113,0.6)]',
    dot: 'bg-knave',
    help: 'Tap a character to mark them as a Knave. Tap again to remove the mark.',
  },
  {
    id: 'erase',
    label: 'Clear',
    Icon: Eraser,
    on: 'bg-paper-dim text-ink-900',
    dot: 'bg-paper-dim',
    help: 'Tap a character to clear your mark.',
  },
];

export function ToolBar({ tool, onTool, disabled }: { tool: Tool; onTool: (t: Tool) => void; disabled?: boolean }) {
  const active = TOOLS.find((t) => t.id === tool)!;
  return (
    <div className="mx-auto w-full max-w-[520px]">
      <div className="flex items-center gap-1 rounded-xl border border-ink-700 bg-ink-850 p-1" role="toolbar" aria-label="What tapping a character does">
        {TOOLS.map(({ id, label, Icon, on, help }) => (
          <button
            key={id}
            type="button"
            disabled={disabled}
            aria-pressed={tool === id}
            title={help}
            onClick={() => onTool(id)}
            className={[
              'flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium transition disabled:opacity-40',
              tool === id ? on : 'text-paper-dim hover:bg-ink-800 hover:text-paper',
            ].join(' ')}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>
      {!disabled && (
        <p key={tool} className="mt-1.5 flex animate-fadein items-start gap-2 px-1 text-[12px] leading-snug text-paper-mute" aria-live="polite">
          <span className={`mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full ${active.dot}`} />
          {active.help}
        </p>
      )}
    </div>
  );
}

export function GameControls({
  onCheck,
  onHint,
  canCheck,
  disabled,
  pendingCount,
  spotlightCheck = false,
}: {
  onCheck: () => void;
  onHint: () => void;
  canCheck: boolean;
  disabled: boolean;
  pendingCount: number;
  /** First-game guidance is pointing at the check button. */
  spotlightCheck?: boolean;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-2">
      <button
        type="button"
        className={`btn-primary ${spotlightCheck ? 'guide-spot' : ''}`}
        data-guide-active={spotlightCheck || undefined}
        onClick={onCheck}
        disabled={disabled || !canCheck}
        title={canCheck ? 'Check the characters you have marked' : 'Mark at least one character first'}
      >
        <CheckCheck className="h-4 w-4" />
        Check my answers
        {pendingCount > 0 && <span className="rounded-full bg-ink-900/10 px-1.5 text-xs">{pendingCount}</span>}
      </button>
      <button type="button" className="btn-ghost" onClick={onHint} disabled={disabled}>
        <Lightbulb className="h-4 w-4 text-gold" />
        Hint
      </button>
    </div>
  );
}
