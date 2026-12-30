import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  isAuthenticated: boolean;
  onPrimaryAction: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isAuthenticated,
  onPrimaryAction,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = isAuthenticated
    ? [
        { label: 'Showreel', href: '#work' },
        { label: 'Capabilities', href: '#capabilities' },
        { label: 'Process', href: '#process' },
        { label: 'Contact', href: '#contact' },
      ]
    : [
        { label: 'Overview', href: '#overview' },
        { label: 'Capabilities', href: '#capabilities' },
        { label: 'Process', href: '#process' },
        { label: 'Contact', href: '#contact' },
      ];

  const primaryLabel = isAuthenticated ? 'Start a Project' : 'Connect Drive';

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-900 bg-[#050505]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-zinc-100 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#F2B705]"
        >
          Viraj Narasinghe
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-zinc-100 after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#F2B705] after:transition-all after:duration-200 hover:after:w-full"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#F2B705] px-5 py-2.5 text-sm font-semibold text-[#050505] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#f6c431] active:scale-[0.98]"
          >
            {primaryLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-800 text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white md:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-zinc-900 bg-[#08080A] px-6 py-5 md:hidden">
          <nav className="flex flex-col gap-4">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1 text-base font-medium text-zinc-300 hover:text-[#F2B705]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onPrimaryAction();
              }}
              className="mt-2 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#F2B705] px-5 py-2.5 text-sm font-semibold text-[#050505]"
            >
              {primaryLabel}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
