/**
 * Minimal SVG bust silhouettes. Variant picks headwear/hair so every character
 * looks distinct without cartoonish detail. Colour comes from `currentColor`.
 */
const HEADWEAR = [
  // 0: hood
  <path key="h0" d="M14 24c0-7 4.5-12 10-12s10 5 10 12v5h-3v-4c0-4.5-3-8-7-8s-7 3.5-7 8v4h-3z" opacity="0.9" />,
  // 1: top hat
  <g key="h1">
    <rect x="17.5" y="5" width="13" height="10" rx="1.2" />
    <rect x="14" y="14" width="20" height="2.6" rx="1.3" />
  </g>,
  // 2: beret
  <path key="h2" d="M14.5 17.5c0-4 4.5-6.5 10-6.5s10 2 10 5c0 1.2-1 1.8-2.5 1.6-3-.5-5.5-.8-8-.8s-5 .3-7.5.9c-1.2.3-2-.1-2-.2z" />,
  // 3: bun hair
  <g key="h3">
    <circle cx="24" cy="10" r="3.4" />
    <path d="M16 21c0-5 3.5-8.5 8-8.5s8 3.5 8 8.5c-2-2.5-4.8-3.6-8-3.6s-6 1.1-8 3.6z" />
  </g>,
  // 4: wide-brim hat
  <g key="h4">
    <path d="M18.5 15c0-3.5 2.5-6 5.5-6s5.5 2.5 5.5 6z" />
    <rect x="11.5" y="14.6" width="25" height="2.4" rx="1.2" />
  </g>,
  // 5: no headwear, side part
  <path key="h5" d="M16.2 20.5c0-5 3.6-8.3 7.8-8.3 4.5 0 7.8 3.2 7.8 7.6-2.5-1.6-6-3-10.5-2.8-2 .1-3.6 1.6-5.1 3.5z" />,
  // 6: cap with peak
  <g key="h6">
    <path d="M16.5 18c0-4.5 3.3-7.5 7.5-7.5s7.5 3 7.5 7.5z" />
    <rect x="22" y="16.6" width="14" height="2.2" rx="1.1" />
  </g>,
  // 7: feathered cap
  <g key="h7">
    <path d="M16.5 17.5c0-4 3.3-6.8 7.5-6.8s7.5 2.8 7.5 6.8z" />
    <path d="M29 11c3-4 6-5 8-5-1 3-3.5 6-7 7z" />
  </g>,
];

export function CharacterAvatar({ variant, className = '' }: { variant: number; className?: string }) {
  const hw = HEADWEAR[variant % HEADWEAR.length];
  const collar = variant % 3;
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <g fill="currentColor">
        {/* shoulders */}
        <path d="M8 46c0-9 7-15 16-15s16 6 16 15z" opacity="0.55" />
        {collar === 1 && <path d="M19 31.5l5 6 5-6" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.8" />}
        {collar === 2 && <rect x="22.6" y="33" width="2.8" height="9" rx="1.2" opacity="0.8" />}
        {/* neck + head */}
        <rect x="21.5" y="26" width="5" height="6" rx="2" opacity="0.7" />
        <circle cx="24" cy="21" r="7.2" opacity="0.8" />
        {hw}
      </g>
    </svg>
  );
}
