'use client';

import { useState } from 'react';
import type { ThemeConfig } from '@/lib/wedding-site-themes';
import type { WeddingSiteStructure } from '@junea/database';

type NavbarSectionProps = {
  config: WeddingSiteStructure['navbar'];
  theme: ThemeConfig;
  navItems: string[];
};

export function NavbarSection({ config, theme, navItems }: NavbarSectionProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav
      className="w-full px-5 md:px-16 h-16 md:h-[72px] flex items-center justify-center"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="w-full max-w-[1312px] flex items-center justify-between">
        {/* Logo */}
        <div 
          className="text-2xl md:text-4xl tracking-tight"
          style={{ 
            fontFamily: theme.fonts.heading,
            color: theme.colors.text,
          }}
        >
          {config.logoText}
        </div>

        {/* Desktop Nav Links - hidden on mobile */}
        <div className="hidden lg:flex items-center gap-8">
          {navItems.map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
              className="text-base font-semibold uppercase tracking-tight hover:opacity-80 transition-opacity"
              style={{ 
                fontFamily: theme.fonts.body,
                color: theme.colors.text,
              }}
            >
              {item}
            </a>
          ))}
        </div>

        {/* Desktop CTA Button - hidden on mobile */}
        <button
          className="hidden md:block px-6 py-3 text-base lg:text-xl tracking-tight transition-opacity hover:opacity-90"
          style={{ 
            fontFamily: theme.fonts.heading,
            fontStyle: 'italic',
            backgroundColor: theme.colors.buttonBg,
            color: theme.colors.buttonText,
            border: `1px solid ${theme.colors.buttonBg}`,
          }}
        >
          Je confirme ma venue
        </button>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke={theme.colors.text}
            strokeWidth="2"
            strokeLinecap="round"
          >
            {mobileMenuOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div 
          className="absolute top-16 left-0 right-0 z-50 md:hidden flex flex-col items-center py-4 gap-4 shadow-lg"
          style={{ backgroundColor: theme.colors.background }}
        >
          {navItems.map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
              className="text-base font-medium uppercase tracking-tight py-2 hover:opacity-80 transition-opacity"
              style={{ 
                fontFamily: theme.fonts.body,
                color: theme.colors.text,
              }}
              onClick={() => setMobileMenuOpen(false)}
            >
              {item}
            </a>
          ))}
          <button
            className="mt-2 px-6 py-3 text-base tracking-tight transition-opacity hover:opacity-90"
            style={{ 
              fontFamily: theme.fonts.heading,
              fontStyle: 'italic',
              backgroundColor: theme.colors.buttonBg,
              color: theme.colors.buttonText,
              border: `1px solid ${theme.colors.buttonBg}`,
            }}
            onClick={() => setMobileMenuOpen(false)}
          >
            Je confirme ma venue
          </button>
        </div>
      )}
    </nav>
  );
}
