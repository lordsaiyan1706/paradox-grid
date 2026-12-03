import { Clapperboard, GraduationCap, Lightbulb } from 'lucide-react';
import { useState } from 'react';
import type { Settings } from '../hooks/useSettings';
import { Modal } from './Modal';

function Toggle({ label, desc, checked, onChange }: { label: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
      <span>
        <span className="block text-sm text-paper">{label}</span>
        <span className="block text-xs text-paper-mute">{desc}</span>
      </span>
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="relative mt-0.5 h-6 w-10 shrink-0 rounded-full bg-ink-600 transition peer-checked:bg-knight peer-focus-visible:ring-2 peer-focus-visible:ring-gold/70 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-paper after:transition peer-checked:after:translate-x-4" />
    </label>
  );
}

export function SettingsModal({
  open,
  onClose,
  settings,
  onChange,
  onResetStats,
  onReplayIntro,
  onReplayTutorial,
  onReplayTips,
  tipsEnabled,
}: {
  open: boolean;
  onClose: () => void;
  settings: Settings;
  onChange: (p: Partial<Settings>) => void;
  onResetStats: () => void;
  onReplayIntro: () => void;
  onReplayTutorial: () => void;
  onReplayTips: () => void;
  /** First-game tips are still pending. */
  tipsEnabled: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  return (
    <Modal open={open} onClose={onClose} title="Settings">
      <div className="divide-y divide-ink-700">
        <Toggle label="Show timer" desc="Display the clock while you play. Time is still recorded." checked={settings.showTimer} onChange={(v) => onChange({ showTimer: v })} />
        <Toggle
          label="Ask before revealing"
          desc="Clicking a hidden character selects it first; reveal with the button or R."
          checked={settings.confirmReveal}
          onChange={(v) => onChange({ confirmReveal: v })}
        />
        <Toggle label="Reduce motion" desc="Turn off board animations." checked={settings.reduceMotion} onChange={(v) => onChange({ reduceMotion: v })} />
      </div>
      <div className="mt-2 border-t border-ink-700 pt-4">
        <div className="label mb-2">Learning</div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-ghost" onClick={onReplayIntro}>
            <Clapperboard className="h-4 w-4 text-gold" /> Replay introduction
          </button>
          <button type="button" className="btn-ghost" onClick={onReplayTutorial}>
            <GraduationCap className="h-4 w-4 text-gold" /> Replay tutorial
          </button>
        </div>
        <button type="button" className="btn-ghost mt-2 w-full text-paper-dim" onClick={onReplayTips} disabled={tipsEnabled}>
          <Lightbulb className="h-4 w-4 text-gold" />
          {tipsEnabled ? 'Tips will show in your next game' : 'Show first-game tips again'}
        </button>
      </div>
      <div className="mt-4 border-t border-ink-700 pt-4">
        {confirming ? (
          <div className="flex items-center gap-2">
            <span className="flex-1 text-sm text-paper-dim">Erase all statistics on this device?</span>
            <button type="button" className="btn border border-knave/60 text-knave hover:bg-knave/10" onClick={() => { onResetStats(); setConfirming(false); }}>
              Erase
            </button>
            <button type="button" className="btn-ghost" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <button type="button" className="btn-ghost w-full text-paper-dim" onClick={() => setConfirming(true)}>
            Reset statistics
          </button>
        )}
      </div>
    </Modal>
  );
}
