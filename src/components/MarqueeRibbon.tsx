import React from 'react';
import { MARQUEE_ITEMS } from '../lib/studioData';

export const MarqueeRibbon: React.FC = () => {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      className="relative overflow-hidden border-y border-zinc-900 bg-[#08080A] py-4 select-none"
      aria-label="Specialties"
    >
      <div className="animate-portfolio-marquee flex items-center gap-8 text-sm font-medium tracking-wide text-zinc-400">
        {repeated.map((label, idx) => (
          <React.Fragment key={`${label}-${idx}`}>
            <span className="whitespace-nowrap text-zinc-300">{label}</span>
            <span className="text-[#F2B705]/70" aria-hidden="true">
              ·
            </span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
