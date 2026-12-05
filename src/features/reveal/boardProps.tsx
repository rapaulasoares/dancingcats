/** Drawn detective things for the pin board, so it stays sharp at any size and needs no image files. */

import type { ActionIcon } from '../../content/reveal';

export function StepIcon({ kind }: { kind: ActionIcon }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {kind === 'research' && (
        <>
          {/* An open book under a lens. */}
          <path d="M6 12c6-3 12-3 18 1 6-4 12-4 18-1v24c-6-3-12-3-18 1-6-4-12-4-18-1Z" />
          <path d="M24 13v24" />
          <circle cx="33" cy="22" r="5" />
          <path d="M37 26l5 5" />
        </>
      )}
      {kind === 'share' && (
        <>
          <path d="M8 20v9h7l18 9V11l-18 9Z" />
          <path d="M15 30l3 10h6l-3-8" />
          <path d="M39 18l4-3M40 25h5M39 32l4 3" />
        </>
      )}
      {kind === 'think' && (
        <>
          {/* A head with a question inside. */}
          <path d="M14 43v-8c-5-3-7-8-7-14C7 11 15 5 25 5s16 7 16 15l4 8h-5v6c0 3-3 4-7 4h-3v5" />
          <path d="M19 17c0-4 3-6 6-6s6 2 6 5c0 4-6 4-6 8" />
          <circle cx="25" cy="31" r="0.8" fill="currentColor" />
        </>
      )}
      {kind === 'decide' && (
        <>
          {/* A leaf held by two people. */}
          <path d="M24 28c-9 0-13-7-12-18 11-1 18 4 17 14" />
          <path d="M24 30c0-8 4-13 13-13 1 9-4 14-13 13Z" />
          <path d="M24 30v6" />
          <path d="M7 38c5-2 9-1 13 2h8c4-3 8-4 13-2" />
          <path d="M14 44h20" />
        </>
      )}
    </svg>
  );
}

export function Fingerprint() {
  // Nested, slightly broken loops, like a print left on paper.
  const loops = [4, 8, 12, 16, 20, 24, 28];
  return (
    <svg viewBox="0 0 70 86" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      {loops.map((r, i) => (
        <path
          key={r}
          d={`M${35 - r} ${52 + r * 0.6}C${35 - r * 1.15} ${40 - r * 1.35} ${35 + r * 1.15} ${40 - r * 1.35} ${35 + r} ${48 + r * 0.9}`}
          strokeDasharray={i % 2 ? '19 4 31 3' : '33 3 12 5'}
        />
      ))}
      <path d="M35 40c3 8 2 20-3 30" />
    </svg>
  );
}

export function MagnifyingGlass() {
  return (
    <svg viewBox="0 0 200 200">
      <defs>
        <linearGradient id="cta-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe7a1" />
          <stop offset="0.45" stopColor="#c99a2e" />
          <stop offset="1" stopColor="#6e4f12" />
        </linearGradient>
        <linearGradient id="cta-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5530" />
          <stop offset="1" stopColor="#3f2312" />
        </linearGradient>
        <radialGradient id="cta-lens" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="0.6" stopColor="#bfe3e8" stopOpacity="0.22" />
          <stop offset="1" stopColor="#4a7d86" stopOpacity="0.35" />
        </radialGradient>
      </defs>
      <g transform="rotate(45 80 80)">
        <rect x="130" y="73" width="18" height="14" rx="3" fill="url(#cta-brass)" />
        <rect x="145" y="68" width="76" height="24" rx="12" fill="url(#cta-wood)" />
        <rect x="150" y="72" width="62" height="5" rx="2.5" fill="#fff" opacity="0.18" />
      </g>
      <circle cx="80" cy="80" r="56" fill="url(#cta-lens)" stroke="url(#cta-brass)" strokeWidth="13" />
      <circle cx="80" cy="80" r="49" fill="none" stroke="#5a410f" strokeWidth="1.5" />
      <path d="M45 66c5-15 17-24 32-26" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.75" />
    </svg>
  );
}

export function PocketWatchProp() {
  return (
    <svg viewBox="0 0 200 220">
      <defs>
        <linearGradient id="cta-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0b8" />
          <stop offset="0.5" stopColor="#d4a537" />
          <stop offset="1" stopColor="#765414" />
        </linearGradient>
      </defs>
      {/* The chain trailing away. */}
      <path d="M100 34C110 2 150 6 168 30s28 20 40 6" fill="none" stroke="url(#cta-gold)" strokeWidth="7" strokeDasharray="9 5" strokeLinecap="round" />
      <circle cx="100" cy="42" r="14" fill="none" stroke="url(#cta-gold)" strokeWidth="8" />
      <rect x="89" y="52" width="22" height="18" rx="4" fill="url(#cta-gold)" />
      <circle cx="100" cy="138" r="76" fill="url(#cta-gold)" />
      <circle cx="100" cy="138" r="66" fill="#8a6a1c" />
      <circle cx="100" cy="138" r="62" fill="#fbf4df" />
      {['XII', 'III', 'VI', 'IX'].map((n, i) => (
        <text key={n} x={[100, 148, 100, 52][i]} y={[93, 144, 193, 144][i]} textAnchor="middle" fontFamily="Georgia, serif" fontSize="17" fill="#3a2c0e">
          {n}
        </text>
      ))}
      {[1, 2, 4, 5, 7, 8, 10, 11].map((h) => (
        <line key={h} x1="100" y1="82" x2="100" y2="91" stroke="#3a2c0e" strokeWidth="2.5" transform={`rotate(${h * 30} 100 138)`} />
      ))}
      <path d="M100 138L72 120" stroke="#241c0a" strokeWidth="6" strokeLinecap="round" />
      <path d="M100 138L128 100" stroke="#241c0a" strokeWidth="4" strokeLinecap="round" />
      <circle cx="100" cy="138" r="5.5" fill="url(#cta-gold)" stroke="#5a410f" />
      <path d="M58 112c9-19 26-30 48-30" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

/** A red exclamation mark, as if inked with a rubber stamp that did not take evenly. */
export function ExclamationStamp() {
  return (
    <svg viewBox="0 0 100 100">
      <defs>
        <filter id="cta-ink" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" result="rough" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -5 3.4" result="holes" />
          <feComposite in="rough" in2="holes" operator="in" />
        </filter>
      </defs>
      <g filter="url(#cta-ink)" fill="#b3261e" stroke="#b3261e">
        <circle cx="50" cy="50" r="43" fill="none" strokeWidth="7" />
        <circle cx="50" cy="50" r="34" fill="none" strokeWidth="2" />
        <path d="M41 22h18l-4 38h-10Z" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="50" cy="72" r="7.5" stroke="none" />
      </g>
    </svg>
  );
}
