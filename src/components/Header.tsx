import { BarChart3, ChevronLeft, CircleHelp, Settings } from 'lucide-react';

export function Logo({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
  const box = size === 'lg' ? 'h-12 w-12 gap-1 p-1.5' : 'h-7 w-7 gap-[3px] p-1';
  const cells = ['K', 'N', 'N', 'K'];
  return (
    <span className={`grid grid-cols-2 rounded-lg border border-ink-600 bg-ink-850 ${box}`} aria-hidden="true">
      {cells.map((c, i) => (
        <span key={i} className={`rounded-[3px] border ${c === 'K' ? 'border-knight bg-knight/20' : 'border-knave bg-knave/20'}`} />
      ))}
    </span>
  );
}

export function Header({
  subtitle,
  onHome,
  onHelp,
  onStats,
  onSettings,
}: {
  subtitle?: string;
  onHome?: () => void;
  onHelp: () => void;
  onStats: () => void;
  onSettings: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-700/70 bg-ink-900/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-3 sm:px-6">
        {onHome && (
          <button type="button" className="icon-btn -ml-1" onClick={onHome} aria-label="Back to menu">
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        <button type="button" onClick={onHome} className="flex items-center gap-2.5" aria-label="Paradox Grid home">
          <Logo />
          <span className="font-display text-[17px] font-semibold tracking-[0.08em] sm:text-lg">PARADOX GRID</span>
        </button>
        {subtitle && (
          <span className="ml-1 hidden rounded-full border border-ink-600 px-2.5 py-0.5 text-xs text-paper-dim sm:inline">{subtitle}</span>
        )}
        <nav className="ml-auto flex items-center">
          <button type="button" className="icon-btn" onClick={onHelp} aria-label="How to play">
            <CircleHelp className="h-5 w-5" />
          </button>
          <button type="button" className="icon-btn" onClick={onStats} aria-label="Statistics">
            <BarChart3 className="h-5 w-5" />
          </button>
          <button type="button" className="icon-btn" onClick={onSettings} aria-label="Settings">
            <Settings className="h-5 w-5" />
          </button>
        </nav>
      </div>
    </header>
  );
}
