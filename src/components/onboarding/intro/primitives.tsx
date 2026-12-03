import type { CSSProperties, ReactNode } from 'react';
import { CharacterAvatar } from '../../CharacterAvatar';

/** Inline animation delay. Collapsed to zero by the reduced-motion rules in index.css. */
export const at = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

export type Tone = 'neutral' | 'knight' | 'knave';

/* ----------------------------------------------------------------- emblems */

/** Fine-line crown: the Knight's emblem. */
export function CrownMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M8 30 L5 11 L19 20 L32 5 L45 20 L59 11 L56 30 Z" fill="currentColor" fillOpacity="0.12" />
      <path d="M9 35 H55" strokeLinecap="round" />
      <circle cx="5" cy="11" r="2.4" fill="currentColor" />
      <circle cx="32" cy="5" r="2.6" fill="currentColor" />
      <circle cx="59" cy="11" r="2.4" fill="currentColor" />
      <circle cx="32" cy="24" r="2" fill="currentColor" fillOpacity="0.6" />
    </svg>
  );
}

/** Venetian half-mask: the Knave's emblem. */
export function MaskMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <path
        fillRule="evenodd"
        fill="currentColor"
        fillOpacity="0.12"
        d="M6 15 C6 7 18 5 32 11 C46 5 58 7 58 15 C58 26 49 33 40 29.5 C36 28 34.5 24 32 24 C29.5 24 28 28 24 29.5 C15 33 6 26 6 15 Z M13 16 C15 12 22 12 25 16 C22 19.5 16 19.5 13 16 Z M39 16 C42 12 49 12 51 16 C48 19.5 42 19.5 39 16 Z"
      />
      <path d="M6 15 C3 17 2 22 3 27 M58 15 C61 17 62 22 61 27" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/** Small inline marks used in tallies and the grid. */
export function Mark({ kind, className = 'h-3 w-5' }: { kind: 'K' | 'N'; className?: string }) {
  return kind === 'K' ? <CrownMark className={`${className} text-cine-sage`} /> : <MaskMark className={`${className} text-cine-rose`} />;
}

/* --------------------------------------------------------------- portraits */

const TONE: Record<Tone, { frame: string; fill: string; figure: string }> = {
  neutral: { frame: 'border-cine-ivory/20', fill: 'from-cine-slate/90 to-cine-night', figure: 'text-cine-ivory/30' },
  knight: { frame: 'border-cine-sage/70', fill: 'from-[#1d2a25] to-cine-night', figure: 'text-cine-sage' },
  knave: { frame: 'border-cine-rose/70', fill: 'from-[#2c1e22] to-cine-night', figure: 'text-cine-rose' },
};

const SIZE = {
  lg: 'h-40 w-[116px] sm:h-60 sm:w-44',
  md: 'h-36 w-[104px] sm:h-44 sm:w-32',
  sm: 'h-28 w-20 sm:h-32 sm:w-24',
};

/**
 * An arch-topped portrait frame around one of the game's character silhouettes.
 * The arch keeps the composition editorial rather than "card in a card".
 */
export function Portrait({
  variant,
  tone = 'neutral',
  size = 'lg',
  tag,
  glow = false,
  children,
}: {
  variant: number;
  tone?: Tone;
  size?: keyof typeof SIZE;
  tag?: string;
  glow?: boolean;
  children?: ReactNode;
}) {
  const t = TONE[tone];
  const shadow =
    glow && tone === 'knight'
      ? 'shadow-[0_0_48px_-8px_rgba(165,199,180,0.55)]'
      : glow && tone === 'knave'
        ? 'shadow-[0_0_48px_-8px_rgba(209,139,145,0.55)]'
        : '';
  return (
    <div className={`relative overflow-hidden rounded-b-2xl rounded-t-full border bg-gradient-to-b ${t.frame} ${t.fill} ${SIZE[size]} ${shadow}`}>
      <CharacterAvatar variant={variant} className={`absolute bottom-0 left-1/2 h-[78%] w-[108%] -translate-x-1/2 ${t.figure}`} />
      {tag && (
        <span className="absolute left-1/2 top-[18%] -translate-x-1/2 font-mono text-[13px] tracking-wider text-cine-ivory/60">{tag}</span>
      )}
      {children}
    </div>
  );
}

/** A neutral portrait that resolves into a toned one at `delay` ms. */
export function ResolvingPortrait({
  variant,
  tone,
  delay,
  size = 'md',
  tag,
}: {
  variant: number;
  tone: Exclude<Tone, 'neutral'>;
  delay: number;
  size?: keyof typeof SIZE;
  tag?: string;
}) {
  return (
    <div className="relative">
      <Portrait variant={variant} size={size} tag={tag}>
        <Unknown />
      </Portrait>
      <div className="intro-fade absolute inset-0" style={at(delay)}>
        <Portrait variant={variant} size={size} tone={tone} tag={tag} glow>
          <span className="absolute right-1/2 top-[6%] translate-x-1/2">
            <Mark kind={tone === 'knight' ? 'K' : 'N'} className="h-4 w-7" />
          </span>
        </Portrait>
      </div>
    </div>
  );
}

/** "Identity unknown" marker. */
export function Unknown() {
  return <span className="absolute left-1/2 top-[6%] -translate-x-1/2 font-display text-lg leading-none text-cine-ivory/50">?</span>;
}

/* ------------------------------------------------------------------ speech */

/** A speech bubble whose words type themselves in, one character at a time. */
export function SpeechBubble({
  text,
  speaker,
  start = 0,
  perChar = 45,
  tail = 'left',
}: {
  text: string;
  speaker?: string;
  start?: number;
  perChar?: number;
  tail?: 'left' | 'center';
}) {
  const chars = Array.from(`“${text}”`);
  return (
    <div className="intro-pop relative w-max max-w-[260px] rounded-2xl border border-cine-gold/50 bg-[#1b1a17] px-5 py-3.5 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.8)]" style={at(start)}>
      {speaker && <div className="mb-1 text-[12px] font-semibold uppercase tracking-[0.2em] text-cine-gold">{speaker} says</div>}
      <p className="font-display text-[22px] leading-snug text-cine-ivory sm:text-2xl">
        <span aria-hidden="true">
          {chars.map((c, i) => (
            <span key={i} className="intro-char" style={at(start + 300 + i * perChar)}>
              {c}
            </span>
          ))}
        </span>
        <span className="sr-only">{text}</span>
      </p>
      <span
        className={`absolute -bottom-[7px] h-3 w-3 rotate-45 border-b border-r border-cine-gold/50 bg-[#1b1a17] ${tail === 'left' ? 'left-8' : 'left-1/2 -translate-x-1/2'}`}
      />
    </div>
  );
}

/* ---------------------------------------------------------------- headings */

export function SceneHeading({ title, sub, align = 'center' }: { title: string; sub: string; align?: 'center' | 'responsive' }) {
  const a = align === 'center' ? 'text-center items-center' : 'text-center items-center lg:text-left lg:items-start';
  return (
    <div className={`flex flex-col ${a}`}>
      <h2 className="intro-rise font-display text-[28px] font-medium leading-[1.12] tracking-[0.06em] text-cine-ivory sm:text-[44px] lg:text-[50px]">{title}</h2>
      <p className="intro-rise mt-3 max-w-xl text-[16px] leading-relaxed text-cine-ivory/70 sm:mt-4 sm:text-lg" style={at(180)}>
        {sub}
      </p>
    </div>
  );
}

/** Numbered line used for sequential explanations. */
export function Step({ n, delay, children, tone = 'gold' }: { n: number | ReactNode; delay: number; children: ReactNode; tone?: 'gold' | 'sage' | 'rose' }) {
  const ring = tone === 'sage' ? 'border-cine-sage/60 text-cine-sage' : tone === 'rose' ? 'border-cine-rose/60 text-cine-rose' : 'border-cine-gold/60 text-cine-gold';
  return (
    <li className="intro-rise flex gap-3 sm:gap-4" style={at(delay)}>
      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-display text-[15px] ${ring}`}>{n}</span>
      <div className="text-[16px] leading-relaxed text-cine-ivory/90 sm:text-[17px]">{children}</div>
    </li>
  );
}
