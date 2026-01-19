import type { ThemeConfig } from '@/lib/wedding-site-themes';
import type { WeddingSiteStructure } from '@junea/database';

type HeaderSectionProps = {
  config: WeddingSiteStructure['header'];
  theme: ThemeConfig;
};

export function HeaderSection({ config, theme }: HeaderSectionProps) {
  return (
    <section
      className="w-full px-5 md:px-16 py-16 md:py-28 flex flex-col items-center gap-12 md:gap-20"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="w-full max-w-[1280px] flex flex-col items-center gap-12 md:gap-20">
        {/* Content */}
        <div className="max-w-[768px] flex flex-col items-center gap-6 md:gap-8">
          {/* Title and Subtitle */}
          <div className="flex flex-col items-center gap-4 md:gap-6">
            <h1
              className="text-[40px] md:text-[64px] lg:text-[96px] leading-[120%] md:leading-[100%] text-center"
              style={{ 
                fontFamily: theme.fonts.heading,
                fontStyle: 'italic',
                color: theme.colors.text,
                letterSpacing: '-0.04em',
              }}
            >
              {config.title || 'Léa & Yohan se disent oui !'}
            </h1>
            
            {config.subtitle && (
              <p
                className="text-sm md:text-lg leading-[150%] text-center uppercase"
                style={{ 
                  fontFamily: theme.fonts.tagline,
                  color: theme.colors.text,
                  letterSpacing: '-0.03em',
                }}
              >
                {config.subtitle}
              </p>
            )}
          </div>

          {/* RSVP Button */}
          <button
            className="px-6 py-3 text-base md:text-xl transition-opacity hover:opacity-90"
            style={{ 
              fontFamily: theme.fonts.heading,
              fontStyle: 'italic',
              backgroundColor: theme.colors.buttonBg,
              color: theme.colors.buttonText,
              border: `1px solid ${theme.colors.buttonBg}`,
            }}
          >
            {config.rsvpButtonText || 'Je confirme ma venue'}
          </button>

          {/* RSVP Deadline */}
          {config.rsvpDeadline && (
            <p
              className="text-sm md:text-lg leading-[120%] text-center"
              style={{ 
                fontFamily: theme.fonts.heading,
                color: theme.colors.text,
                letterSpacing: '-0.03em',
              }}
            >
              {config.rsvpDeadline}
            </p>
          )}
        </div>

        {/* Cover Image */}
        {config.coverImage && (
          <div 
            className="w-full h-[300px] md:h-[500px] lg:h-[720px] rounded-[16px] md:rounded-[20px] bg-cover bg-center"
            style={{ backgroundImage: `url(${config.coverImage})` }}
          />
        )}
      </div>
    </section>
  );
}
