import { Sign } from '../game/types';

export function SignIcon({ sign, className = 'w-4 h-4' }: { sign: Sign; className?: string }) {
  if (sign === 'sun') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="sunOrb" cx="35%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#ffe19e" />
            <stop offset="55%" stopColor="#ea7634" />
            <stop offset="100%" stopColor="#a93c18" />
          </radialGradient>
        </defs>
        <path
          d="M12 1.8v3.1M12 19.1v3.1M1.8 12h3.1M19.1 12h3.1M4.8 4.8l2.2 2.2M17 17l2.2 2.2M19.2 4.8L17 7M7 17l-2.2 2.2"
          stroke="#471d0b"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          d="M12 1.8v3.1M12 19.1v3.1M1.8 12h3.1M19.1 12h3.1M4.8 4.8l2.2 2.2M17 17l2.2 2.2M19.2 4.8L17 7M7 17l-2.2 2.2"
          stroke="#f3b659"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="5.5" fill="url(#sunOrb)" stroke="#471d0b" strokeWidth="1.8" />
        <ellipse cx="10.4" cy="10.1" rx="1.6" ry="0.9" fill="#fff8de" opacity="0.82" />
      </svg>
    );
  }
  if (sign === 'moon') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="moonGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ccefff" />
            <stop offset="50%" stopColor="#4696c4" />
            <stop offset="100%" stopColor="#1e4b6d" />
          </linearGradient>
        </defs>
        <path
          d="M19.2 14.7A7.6 7.6 0 1 1 9.3 4.8a6.1 6.1 0 0 0 9.9 9.9Z"
          fill="url(#moonGrad)"
          stroke="#153247"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M8.7 8.4a5.2 5.2 0 0 0-2 4.3"
          stroke="#e8f9ff"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.72"
        />
      </svg>
    );
  }
  if (sign === 'star') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="starGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8d4ff" />
            <stop offset="52%" stopColor="#9c72d6" />
            <stop offset="100%" stopColor="#4f2d80" />
          </linearGradient>
        </defs>
        <path
          d="M12 2.4l2.7 6.1 6.6.7-4.9 4.3 1.5 6.4L12 16.6l-5.9 3.3 1.5-6.4L2.7 9.2l6.6-.7L12 2.4Z"
          fill="url(#starGrad)"
          stroke="#2d1a4a"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="M12 5.3l1.1 2.7-2.2 0 1.1-2.7Z" fill="#fff7ff" opacity="0.8" />
      </svg>
    );
  }
  if (sign === 'planet') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="planetGrad" cx="35%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#c7fff2" />
            <stop offset="55%" stopColor="#3c9c89" />
            <stop offset="100%" stopColor="#1b4d45" />
          </radialGradient>
        </defs>
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="3.6"
          transform="rotate(-18 12 12)"
          stroke="#18423a"
          strokeWidth="2.8"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="3.6"
          transform="rotate(-18 12 12)"
          stroke="#9ef0df"
          strokeWidth="1.4"
        />
        <circle cx="12" cy="12" r="5.3" fill="url(#planetGrad)" stroke="#163832" strokeWidth="1.7" />
        <ellipse cx="10.4" cy="10.1" rx="1.6" ry="0.9" fill="#effffb" opacity="0.78" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="arcGrad" cx="35%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#fff7d6" />
          <stop offset="60%" stopColor="#e5b34c" />
          <stop offset="100%" stopColor="#8d5d1a" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="6.4" fill="url(#arcGrad)" stroke="#473010" strokeWidth="1.8" />
      <path d="M12 4.2l1.4 3.5L17 9l-3.6 1.4L12 14l-1.4-3.6L7 9l3.6-1.3L12 4.2Z" fill="#fff8de" />
    </svg>
  );
}

export function DoubleSignIcon({
  sign,
  doubleSign = false,
  className = 'w-4 h-4',
}: {
  sign: Sign;
  doubleSign?: boolean;
  className?: string;
}) {
  if (!doubleSign) return <SignIcon sign={sign} className={className} />;
  return (
    <span className="inline-flex items-center -space-x-1.5" title="Double Sign (+30% affinity)">
      <SignIcon sign={sign} className={className} />
      <SignIcon sign={sign} className={className} />
    </span>
  );
}

export function LocketIcon({
  filledCount = 0,
  className = 'w-6 h-6',
}: {
  filledCount?: number;
  className?: string;
}) {
  const glow = filledCount >= 3 ? '#ffd86b' : filledCount >= 1 ? '#e8a84a' : '#856b4b';
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={`locketFill_${filledCount}`} cx="38%" cy="34%" r="70%">
          <stop offset="0%" stopColor={filledCount >= 1 ? '#fff6c9' : '#b39a78'} />
          <stop offset="55%" stopColor={glow} />
          <stop offset="100%" stopColor={filledCount >= 1 ? '#995c16' : '#4a3824'} />
        </radialGradient>
      </defs>
      <circle cx="16" cy="4.4" r="2.6" stroke="#c89238" strokeWidth="2.1" />
      <path
        d="M16 28s-10.4-6.4-10.4-14a5.8 5.8 0 0 1 10.4-3.6A5.8 5.8 0 0 1 26.4 14C26.4 21.6 16 28 16 28Z"
        fill={`url(#locketFill_${filledCount})`}
        stroke="#3b260f"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Three engraved heart-piece gems */}
      <circle cx="12.6" cy="14" r="1.5" fill={filledCount >= 1 ? '#ff7a4f' : '#574229'} />
      <circle cx="19.4" cy="14" r="1.5" fill={filledCount >= 2 ? '#6ec4f2' : '#574229'} />
      <circle cx="16" cy="19.4" r="1.7" fill={filledCount >= 3 ? '#c69bff' : '#574229'} />
      <path
        d="M10.5 11.4c1-.7 2.2-.8 3.2-.2"
        stroke="#fff8db"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity={filledCount >= 1 ? 0.85 : 0.35}
      />
    </svg>
  );
}

/** Ornate antique-brass corner filigree for Wizard's Companion cards */
export function CornerFiligree({
  className = 'w-5 h-5 text-[#c8963e]',
  flipX = false,
  flipY = false,
}: {
  className?: string;
  flipX?: boolean;
  flipY?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={className}
      fill="none"
      aria-hidden="true"
      style={{
        transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`,
      }}
    >
      <path
        d="M3 25V9C3 5.7 5.7 3 9 3h16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M7 20V11c0-2.2 1.8-4 4-4h9"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.6"
        strokeLinecap="round"
      />
      <circle cx="6.2" cy="6.2" r="1.6" fill="currentColor" />
    </svg>
  );
}

/** Custom inline SVG storybook crest lockup for Title Screen */
export function TitleCrestEmblem({ className = 'w-full max-w-[560px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 176" className={className} fill="none" aria-label="The Second Country">
      <defs>
        <linearGradient id="crestGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff7d6" />
          <stop offset="52%" stopColor="#ecc264" />
          <stop offset="100%" stopColor="#b07624" />
        </linearGradient>
        <filter id="titleDrop" x="-10%" y="-15%" width="120%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#181006" floodOpacity="0.72" />
        </filter>
      </defs>

      <g filter="url(#titleDrop)">
        {/* Top brass hairline rule */}
        <path
          d="M112 26 H273 M367 26 H528"
          stroke="#2c1d0d"
          strokeWidth="3.8"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M112 26 H273 M367 26 H528"
          stroke="url(#crestGold)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="110" cy="26" r="3" fill="#f3cb72" stroke="#2c1d0d" strokeWidth="1.2" />
        <circle cx="530" cy="26" r="3" fill="#f3cb72" stroke="#2c1d0d" strokeWidth="1.2" />
        <path d="M273 26 L279 20 L285 26 L279 32 Z" fill="#ecc264" stroke="#2c1d0d" strokeWidth="1.2" />
        <path d="M355 26 L361 20 L367 26 L361 32 Z" fill="#ecc264" stroke="#2c1d0d" strokeWidth="1.2" />

        {/* Central glowing star emblem */}
        <circle
          cx="320"
          cy="24"
          r="19"
          fill="#ffeaa8"
          fillOpacity="0.42"
          className="animate-crest-glint"
        />
        <path
          d="M320 5 L325 19.4 L339.5 24 L325 28.6 L320 43 L315 28.6 L300.5 24 L315 19.4 Z"
          fill="url(#crestGold)"
          stroke="#3b240a"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <circle cx="320" cy="24" r="3.2" fill="#fffdf0" />

        {/* Primary display title in Fraunces serif */}
        <text
          x="320"
          y="104"
          textAnchor="middle"
          fontFamily="Fraunces, Georgia, serif"
          fontWeight="700"
          fontSize="60"
          letterSpacing="-1"
          fill="#fff9eb"
          stroke="#26190c"
          strokeWidth="5.2"
          paintOrder="stroke fill"
        >
          The Second Country
        </text>

        {/* Bottom flourish divider */}
        <path
          d="M150 124 H298 M342 124 H490"
          stroke="#2c1d0d"
          strokeWidth="3.4"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M150 124 H298 M342 124 H490"
          stroke="url(#crestGold)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M320 115 L324.5 124 L320 133 L315.5 124 Z"
          fill="url(#crestGold)"
          stroke="#2c1d0d"
          strokeWidth="1.4"
        />
        <circle cx="148" cy="124" r="2.4" fill="#f3cb72" stroke="#2c1d0d" strokeWidth="1" />
        <circle cx="492" cy="124" r="2.4" fill="#f3cb72" stroke="#2c1d0d" strokeWidth="1" />

        {/* Subtitle honoring the translation */}
        <text
          x="320"
          y="156"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
          fontWeight="600"
          fontSize="15.5"
          letterSpacing="1.6"
          fill="#fff6df"
          stroke="#24160a"
          strokeWidth="3.4"
          paintOrder="stroke fill"
        >
          A Chronicle of Oakhaven
        </text>
      </g>
    </svg>
  );
}
