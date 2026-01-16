import type { ThemeConfig } from '@/lib/wedding-site-themes';
import type { WeddingSiteStructure } from '@junea/database';

type NavbarSectionProps = {
  config: WeddingSiteStructure['navbar'];
  theme: ThemeConfig;
  navItems: string[];
};

export function NavbarSection({ config, theme, navItems }: NavbarSectionProps) {
  return (
    <nav
      className="w-full px-16 h-[72px] flex items-center justify-center"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="w-full max-w-[1312px] flex items-center justify-between">
        {/* Logo */}
        <div 
          className="text-4xl tracking-tight"
          style={{ 
            fontFamily: theme.fonts.heading,
            color: theme.colors.text,
          }}
        >
          {config.logoText}
        </div>

        {/* Nav Links */}
        <div className="flex items-center gap-8">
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

        {/* CTA Button */}
        <button
          className="px-6 py-3 text-xl uppercase tracking-tight transition-opacity hover:opacity-90"
          style={{ 
            fontFamily: theme.fonts.heading,
            backgroundColor: theme.colors.buttonBg,
            color: theme.colors.buttonText,
            border: `1px solid ${theme.colors.buttonBg}`,
          }}
        >
          Je confirme ma venue
        </button>
      </div>
    </nav>
  );
}
