import { CheckCheck, Crown, Drama, Eraser, Lightbulb, MousePointer2 } from 'lucide-react';

export type Tool = 'inspect' | 'K' | 'N' | 'erase';

const TOOLS: { id: Tool; label: string; Icon: typeof Crown; on: string }[] = [
  { id: 'inspect', label: 'Inspect', Icon: MousePointer2, on: 'bg-paper text-ink-900' },
  { id: 'K', label: 'Knight', Icon: Crown, on: 'bg-knight text-ink-900' },
  { id: 'N', label: 'Knave', Icon: Drama, on: 'bg-knave text-ink-900' },
  { id: 'erase', label: 'Clear', Icon: Eraser, on: 'bg-paper-dim text-ink-900' },
];

export function ToolBar({ tool, onTool, disabled }: { tool: Tool; onTool: (t: Tool) => void; disabled?: boolean }) {
  return (
    <div className="mx-auto flex w-full max-w-[520px] items-center gap-1 rounded-xl border border-ink-700 bg-ink-850 p-1" role="toolbar" aria-label="Click tool">
      {TOOLS.map(({ id, label, Icon, on }) => (
        <button
          key={id}
          type="button"
          disabled={disabled}
          aria-pressed={tool === id}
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
  );
}

export function GameControls({
  onCheck,
  onHint,
  canCheck,
  disabled,
  pendingCount,
}: {
  onCheck: () => void;
  onHint: () => void;
  canCheck: boolean;
  disabled: boolean;
  pendingCount: number;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-2">
      <button type="button" className="btn-primary" onClick={onCheck} disabled={disabled || !canCheck}>
        <CheckCheck className="h-4 w-4" />
        Check Board
        {pendingCount > 0 && <span className="rounded-full bg-ink-900/10 px-1.5 text-xs">{pendingCount}</span>}
      </button>
      <button type="button" className="btn-ghost" onClick={onHint} disabled={disabled}>
        <Lightbulb className="h-4 w-4 text-gold" />
        Hint
      </button>
    </div>
  );
}
