import type { ThemeConfig } from '@/lib/wedding-site-themes';
import type { WeddingSiteStructure } from '@junea/database';

type GiftSectionProps = {
  config: WeddingSiteStructure['gift'];
  theme: ThemeConfig;
  cagnotteToken?: string | null;
};

export function GiftSection({ config, theme, cagnotteToken }: GiftSectionProps) {
  const buttonHref = cagnotteToken ? `/c/${cagnotteToken}` : undefined;

  return (
    <section
      id="cadeau"
      className="w-full px-5 md:px-16 py-16 md:py-28 flex flex-col items-center gap-8 md:gap-20"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="w-full max-w-[1280px] flex flex-col lg:flex-row items-start lg:items-center gap-8 lg:gap-20">
        {/* Content */}
        <div className="w-full lg:w-[600px] flex flex-col gap-6 md:gap-8 shrink-0">
          <div className="flex flex-col gap-4">
            <span
              className="text-sm md:text-base font-medium uppercase"
              style={{
                fontFamily: theme.fonts.tagline,
                color: theme.colors.text,
              }}
            >
              {config.tagline}
            </span>
            <h2
              className="text-3xl md:text-4xl lg:text-5xl leading-[120%]"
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
                className="text-sm md:text-base leading-[150%] uppercase"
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

          {buttonHref ? (
            <a
              href={buttonHref}
              className="w-fit px-6 py-3 text-sm md:text-base transition-opacity hover:opacity-90"
              style={{
                fontFamily: theme.fonts.heading,
                fontStyle: 'italic',
                backgroundColor: 'transparent',
                color: theme.colors.text,
                border: `1px solid ${theme.colors.text}`,
              }}
            >
              {config.buttonText}
            </a>
          ) : (
            <button
              className="w-fit px-6 py-3 text-sm md:text-base transition-opacity hover:opacity-90"
              style={{
                fontFamily: theme.fonts.heading,
                fontStyle: 'italic',
                backgroundColor: 'transparent',
                color: theme.colors.text,
                border: `1px solid ${theme.colors.text}`,
              }}
            >
              {config.buttonText}
            </button>
          )}
        </div>

        {/* Image */}
        {config.imageUrl && (
          <div
            className="w-full lg:flex-1 h-[300px] md:h-[400px] lg:h-[640px] rounded-[16px] md:rounded-[20px] bg-cover bg-center"
            style={{ backgroundImage: `url(${config.imageUrl})` }}
          />
        )}
      </div>
    </section>
  );
}
