import type { ThemeConfig } from '@/lib/wedding-site-themes';
import type { WeddingSiteStructure } from '@junea/database';

type GiftSectionProps = {
  config: WeddingSiteStructure['gift'];
  theme: ThemeConfig;
};

export function GiftSection({ config, theme }: GiftSectionProps) {
  return (
    <section
      id="cadeau"
      className="w-full px-16 py-28 flex flex-col items-center gap-20"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="w-full max-w-[1280px] flex items-center gap-20">
        {/* Content */}
        <div className="w-[600px] flex flex-col gap-8 shrink-0">
          <div className="flex flex-col gap-4">
            <span
              className="text-base font-medium uppercase"
              style={{ 
                fontFamily: theme.fonts.tagline,
                color: theme.colors.text,
              }}
            >
              {config.tagline}
            </span>
            <h2
              className="text-5xl leading-[120%] tracking-tight"
              style={{ 
                fontFamily: theme.fonts.heading,
                color: theme.colors.text,
                letterSpacing: '-0.03em',
              }}
            >
              {config.title}
            </h2>
            {config.description && (
              <p
                className="text-base leading-[150%] uppercase tracking-tight"
                style={{ 
                  fontFamily: theme.fonts.body,
                  color: theme.colors.text,
                  letterSpacing: '-0.03em',
                }}
              >
                {config.description}
              </p>
            )}
          </div>

          <button
            className="w-fit px-6 py-3 text-base uppercase tracking-tight transition-opacity hover:opacity-90"
            style={{ 
              fontFamily: theme.fonts.heading,
              backgroundColor: 'transparent',
              color: theme.colors.text,
              border: `1px solid ${theme.colors.text}`,
            }}
          >
            {config.buttonText}
          </button>
        </div>

        {/* Image */}
        {config.imageUrl && (
          <div 
            className="flex-1 h-[640px] rounded-[20px] bg-cover bg-center"
            style={{ backgroundImage: `url(${config.imageUrl})` }}
          />
        )}
      </div>
    </section>
  );
}
