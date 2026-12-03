import { CharacterAvatar } from '../../../CharacterAvatar';
import { Mark, SceneHeading, Step, at } from '../primitives';

/** Balanced board: two Knights and two Knaves in every row and column. */
const BOARD = 'KNKN NKKN KNNK NKNK'.replace(/ /g, '').split('') as ('K' | 'N')[];
const ROW = 1; // highlight row B
const COL = 2; // then column 3
const T_GRID = 300;
const T_TINT = 800;
const T_ROW = 2000;
const T_COL = 3300;

/** Compact two-line tally that fits under a single column. */
function ColumnTally({ delay }: { delay: number }) {
  return (
    <div className="intro-pop flex flex-col items-center gap-0.5 text-[13px] leading-none text-cine-ivory/90" style={at(delay)}>
      <span className="flex items-center gap-1">
        <Mark kind="K" className="h-2.5 w-4" />2
      </span>
      <span className="flex items-center gap-1">
        <Mark kind="N" className="h-2.5 w-4" />2
      </span>
    </div>
  );
}

function Tally({ delay, className = '' }: { delay: number; className?: string }) {
  return (
    <div className={`intro-pop flex items-center gap-1.5 whitespace-nowrap text-[14px] text-cine-ivory/90 ${className}`} style={at(delay)}>
      <Mark kind="K" className="h-3 w-5" />
      <span>2</span>
      <span className="text-cine-ivory/30">·</span>
      <Mark kind="N" className="h-3 w-5" />
      <span>2</span>
    </div>
  );
}

/** 04 · The board has its own secrets. */
export function SceneGridRules() {
  return (
    <div className="flex flex-col items-center">
      <SceneHeading title="THE BOARD HAS ITS OWN SECRETS." sub="Every row and column follows the same rule." />
      <div className="mt-6 flex flex-col items-center gap-6 sm:mt-10 sm:gap-8 lg:flex-row lg:items-center lg:gap-20">
        <div
          className="intro-pop grid gap-1.5 sm:gap-2"
          style={{ ...at(T_GRID), gridTemplateColumns: 'repeat(4, var(--cell)) auto', gridTemplateRows: 'auto repeat(4, var(--cell)) auto', ['--cell' as string]: 'clamp(44px, 12vw, 64px)' }}
          aria-hidden="true"
        >
          {/* column numbers */}
          {[1, 2, 3, 4].map((c) => (
            <span key={c} className="text-center font-mono text-[12px] text-cine-ivory/40" style={{ gridColumn: c, gridRow: 1 }}>
              {c}
            </span>
          ))}
          {BOARD.map((t, i) => {
            const r = Math.floor(i / 4);
            const c = i % 4;
            return (
              <div key={i} className="relative" style={{ gridColumn: c + 1, gridRow: r + 2 }}>
                <div className="absolute inset-0 overflow-hidden rounded-lg border border-cine-ivory/15 bg-cine-slate/60">
                  <CharacterAvatar variant={(i * 3) % 7} className="absolute bottom-0 left-1/2 h-[80%] w-[80%] -translate-x-1/2 text-cine-ivory/25" />
                </div>
                <div
                  className={`intro-fade absolute inset-0 overflow-hidden rounded-lg border ${t === 'K' ? 'border-cine-sage/60 bg-[#1d2a25]' : 'border-cine-rose/60 bg-[#2c1e22]'}`}
                  style={at(T_TINT + ((r + c) % 7) * 90)}
                >
                  <CharacterAvatar variant={(i * 3) % 7} className={`absolute bottom-0 left-1/2 h-[80%] w-[80%] -translate-x-1/2 ${t === 'K' ? 'text-cine-sage/80' : 'text-cine-rose/80'}`} />
                  <span className="absolute right-1 top-1">
                    <Mark kind={t} className="h-2.5 w-4" />
                  </span>
                </div>
              </div>
            );
          })}
          {/* row highlight + tally */}
          <div
            className="intro-fade pointer-events-none -m-1 rounded-xl border-2 border-cine-gold shadow-[0_0_28px_-6px_rgba(198,168,106,0.6)]"
            style={{ ...at(T_ROW), gridColumn: '1 / 5', gridRow: ROW + 2 }}
          />
          <div className="flex items-center pl-2" style={{ gridColumn: 5, gridRow: ROW + 2 }}>
            <Tally delay={T_ROW + 200} />
          </div>
          {/* column highlight + tally */}
          <div
            className="intro-fade pointer-events-none -m-1 rounded-xl border-2 border-cine-gold shadow-[0_0_28px_-6px_rgba(198,168,106,0.6)]"
            style={{ ...at(T_COL), gridColumn: COL + 1, gridRow: '2 / 6' }}
          />
          <div className="flex justify-center pt-2" style={{ gridColumn: COL + 1, gridRow: 6 }}>
            <ColumnTally delay={T_COL + 200} />
          </div>
        </div>

        <ol className="flex max-w-sm flex-col gap-3 sm:gap-4">
          <Step n="↔" delay={T_ROW}>
            Every <span className="text-cine-gold">row</span> contains exactly two Knights and two Knaves.
          </Step>
          <Step n="↕" delay={T_COL}>
            Every <span className="text-cine-gold">column</span> contains exactly two Knights and two Knaves.
          </Step>
          <li className="intro-rise pl-12 text-[15px] leading-relaxed text-cine-ivory/60" style={at(T_COL + 900)}>
            So once a row has two Knights, the other two must be Knaves.
          </li>
        </ol>
      </div>
    </div>
  );
}
