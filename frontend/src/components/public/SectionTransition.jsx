import React from 'react';

const DEFAULT_RIBBON_ITEMS = [
  'FULL-STACK SYSTEMS',
  'MICROSERVICES ARCHITECTURE',
  'EVENT-DRIVEN APIS',
  'DISTRIBUTED BACKENDS',
  'CLOUD & DEVOPS',
];

export function SectionTransition({
  from = '#F4F1EA',
  to = '#ECE8DF',
  variant = 'wave',
  items = DEFAULT_RIBBON_ITEMS,
  accentColor = 'var(--accent-primary, #2563EB)',
  className = '',
}) {
  if (variant === 'ribbon-wave') {
    const loopItems = [...items, ...items, ...items];
    return (
      <div
        aria-hidden="true"
        className={`relative w-full overflow-hidden -my-px select-none pointer-events-none ${className}`}
        style={{ backgroundColor: '#141414' }}
      >
        <svg viewBox="0 0 1440 56" preserveAspectRatio="none" className="block w-full h-7 sm:h-10 md:h-12 -mt-px">
          <path d="M-4,-2 L1444,-2 L1444,24 C1180,54 920,4 640,34 C380,62 180,14 -4,38 Z" fill={from} />
        </svg>

        <div className="relative py-3 sm:py-4 overflow-hidden">
          <div className="section-ribbon-track flex items-center whitespace-nowrap will-change-transform">
            {loopItems.map((label, idx) => (
              <span
                key={`${label}-${idx}`}
                className="inline-flex items-center gap-5 sm:gap-7 px-3 sm:px-4 font-heading font-black uppercase tracking-[0.06em] text-lg sm:text-2xl md:text-[26px] text-[#F4F1EA]"
                style={{ fontFamily: "'Big Shoulders Display', Impact, sans-serif" }}
              >
                <span>{label}</span>
                <span className="inline-block w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: accentColor }} />
              </span>
            ))}
          </div>
        </div>

        <svg viewBox="0 0 1440 56" preserveAspectRatio="none" className="block w-full h-7 sm:h-10 md:h-12 -mb-px">
          <path d="M-4,18 C240,52 500,6 780,32 C1060,58 1280,14 1444,30 L1444,58 L-4,58 Z" fill={to} />
        </svg>
      </div>
    );
  }

  let pathD = 'M-4,44 C260,84 520,6 820,44 C1080,76 1280,18 1444,40 L1444,98 L-4,98 Z';
  if (variant === 'wave-alt') {
    pathD = 'M-4,32 C240,4 500,80 800,42 C1080,8 1280,68 1444,28 L1444,98 L-4,98 Z';
  } else if (variant === 'curve') {
    pathD = 'M-4,56 C380,4 1060,4 1444,56 L1444,98 L-4,98 Z';
  }

  return (
    <div
      aria-hidden="true"
      className={`relative w-full overflow-hidden -my-px select-none pointer-events-none ${className}`}
      style={{ backgroundColor: from }}
    >
      <svg viewBox="0 0 1440 96" preserveAspectRatio="none" className="block w-full h-10 sm:h-14 md:h-20">
        <path d={pathD} fill={to} />
      </svg>
    </div>
  );
}
