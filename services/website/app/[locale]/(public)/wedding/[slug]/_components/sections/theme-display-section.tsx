import type { ThemeConfig } from '@/lib/wedding-site-themes';
import type { WeddingSiteStructure } from '@junea/database';

type ThemeDisplaySectionProps = {
  config: WeddingSiteStructure['themeSection'];
  theme: ThemeConfig;
};

export function ThemeDisplaySection({ config, theme }: ThemeDisplaySectionProps) {
  return (
    <section
      id="thèmes"
      className="w-full px-5 md:px-16 py-16 md:py-28 flex flex-col items-center gap-8 md:gap-20"
      style={{ backgroundColor: theme.colors.secondary }}
    >
      <div className="w-full max-w-[768px] flex flex-col items-center gap-6 md:gap-8">
        <div className="flex flex-col items-center gap-4">
          <span
            className="text-sm md:text-base font-medium uppercase"
            style={{ 
              fontFamily: theme.fonts.tagline,
              color: theme.colors.primary,
            }}
          >
            {config.tagline}
          </span>
          <h2
            className="text-3xl md:text-4xl lg:text-5xl leading-[120%] text-center"
            style={{ 
              fontFamily: theme.fonts.heading,
              color: theme.colors.primary,
              letterSpacing: '-0.03em',
            }}
          >
            {config.title}
          </h2>
          {config.description && (
            <p
              className="text-sm md:text-base leading-[150%] text-center uppercase"
              style={{ 
                fontFamily: theme.fonts.body,
                color: theme.colors.primary,
                letterSpacing: '-0.03em',
              }}
            >
              {config.description}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
