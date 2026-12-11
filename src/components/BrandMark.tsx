export function BarbellChevronIcon({ className = 'w-28 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left plates */}
      <rect x="6" y="13" width="5" height="18" rx="1" fill="var(--theme-white)" fillOpacity="0.88" />
      <rect x="13" y="9" width="6" height="26" rx="1" fill="var(--theme-white)" fillOpacity="0.94" />
      <rect x="21" y="6" width="6" height="32" rx="1" fill="var(--theme-white)" />
      {/* Bar */}
      <rect x="27" y="19.5" width="126" height="5" fill="var(--theme-white)" fillOpacity="0.82" />
      {/* Right plates */}
      <rect x="153" y="6" width="6" height="32" rx="1" fill="var(--theme-white)" />
      <rect x="161" y="9" width="6" height="26" rx="1" fill="var(--theme-white)" fillOpacity="0.94" />
      <rect x="169" y="13" width="5" height="18" rx="1" fill="var(--theme-white)" fillOpacity="0.88" />
      {/* Center Chevron V + Diamond */}
      <path
        d="M66 10L90 36L114 10H103L90 25L77 10H66Z"
        fill="var(--theme-white)"
      />
      <path d="M90 12L99 21L90 29L81 21L90 12Z" fill="var(--theme-accent)" />
    </svg>
  );
}

export function A1CrestMark({ className = 'w-10 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="a1Silver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--theme-white)" />
          <stop offset="100%" stopColor="#A1A1AA" />
        </linearGradient>
        <linearGradient id="a1Crimson" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--theme-accent-light)" />
          <stop offset="100%" stopColor="var(--theme-accent-hover)" />
        </linearGradient>
      </defs>
      {/* Slanted A */}
      <path
        d="M6 46L24 6H34L30 46H22L23 36H14L10 46H6ZM16.5 29H24L26 16L16.5 29Z"
        fill="url(#a1Silver)"
      />
      {/* Slanted Accent 1 */}
      <path
        d="M36 14L47 6H55L47 46H38L44 16L36 20V14Z"
        fill="url(#a1Crimson)"
      />
    </svg>
  );
}

export function StyledGymName({
  gymName,
  size = 'nav',
}: {
  gymName: string;
  size?: 'nav' | 'hero';
}) {
  const clean = gymName.trim() || 'ALPHA 1 FITNESS';
  const upper = clean.toUpperCase();
  const isDefaultAlpha = upper.includes('ALPHA') && upper.includes('1');

  if (size === 'hero') {
    if (isDefaultAlpha) {
      return (
        <div className="flex flex-col items-center lg:items-start select-none">
          <div className="relative inline-flex items-baseline gap-2.5">
            <span
              className="font-display font-bold italic tracking-tight text-white drop-shadow-[0_4px_24px_rgba(255,255,255,0.18)]"
              style={{ fontSize: 'clamp(3.25rem, 7vw, 5.75rem)', lineHeight: 0.9 }}
            >
              ALPHA
            </span>
            <span
              className="font-display font-bold italic tracking-tight text-[#EF4444]"
              style={{
                fontSize: 'clamp(3.25rem, 7vw, 5.75rem)',
                lineHeight: 0.9,
                filter: 'drop-shadow(0 0 24px var(--theme-accent-glow))',
              }}
            >
              1
            </span>
          </div>
          <span
            className="font-display font-bold italic tracking-[0.26em] text-[#DC2626] mt-1"
            style={{ fontSize: 'clamp(1.25rem, 2.5vw, 2rem)' }}
          >
            FITNESS
          </span>
          <div className="mt-3 flex items-center gap-3">
            <BarbellChevronIcon className="w-36 h-9" />
          </div>
        </div>
      );
    }

    const words = clean.split(/\s+/);
    const last = words.length > 1 ? words.pop() : '';
    const first = words.join(' ');
    return (
      <div className="flex flex-col items-center lg:items-start select-none">
        <h1
          className="font-display font-bold italic tracking-tight text-white leading-[0.92] drop-shadow-[0_4px_24px_rgba(255,255,255,0.18)]"
          style={{ fontSize: 'clamp(3rem, 6.5vw, 5.25rem)' }}
        >
          <span>{first}</span>
          {last ? <span className="text-[#EF4444]"> {last}</span> : null}
        </h1>
        <BarbellChevronIcon className="w-36 h-9 mt-3" />
      </div>
    );
  }

  // Nav single-line wordmark (scales cleanly on small mobile viewports)
  if (isDefaultAlpha) {
    return (
      <span className="font-display text-lg sm:text-2xl font-bold italic tracking-wide whitespace-nowrap inline-flex items-baseline gap-1 sm:gap-1.5">
        <span className="font-bold text-zinc-950 dark:text-white">ALPHA</span>
        <span className="font-bold text-[#DC2626] dark:text-[#EF4444]">1</span>
        <span className="font-bold text-zinc-950 dark:text-white">FITNESS</span>
      </span>
    );
  }

  return (
    <span className="font-display text-lg sm:text-2xl font-bold italic tracking-wide text-zinc-950 dark:text-white truncate">
      {clean}
    </span>
  );
}
