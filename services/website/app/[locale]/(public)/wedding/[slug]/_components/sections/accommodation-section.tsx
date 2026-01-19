import type { ThemeConfig } from '@/lib/wedding-site-themes';
import type { WeddingSiteStructure, AccommodationCard } from '@junea/database';

type AccommodationSectionProps = {
  config: WeddingSiteStructure['accommodation'];
  theme: ThemeConfig;
};

export function AccommodationSection({ config, theme }: AccommodationSectionProps) {
  const cards = config.cards || [];

  return (
    <section
      id="hébergement"
      className="w-full px-5 md:px-16 py-16 md:py-28 flex flex-col items-center gap-8 md:gap-20"
      style={{ backgroundColor: theme.colors.secondary }}
    >
      <div className="w-full max-w-[1280px] flex flex-col items-center gap-8 md:gap-20">
        {/* Header */}
        <div className="max-w-[768px] flex flex-col items-center gap-4">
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

        {/* Cards Grid */}
        {cards.length > 0 && (
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {cards.map((card, index) => (
              <AccommodationCardItem 
                key={index} 
                card={card} 
                theme={theme}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

type AccommodationCardItemProps = {
  card: AccommodationCard;
  theme: ThemeConfig;
};

function AccommodationCardItem({ card, theme }: AccommodationCardItemProps) {
  return (
    <div 
      className="flex flex-col rounded-[16px] md:rounded-[20px] overflow-hidden border"
      style={{ 
        backgroundColor: theme.colors.cardBg,
        borderColor: '#CCC6B9',
      }}
    >
      {/* Image */}
      {card.imageUrl && (
        <div className="relative h-[180px] md:h-[233px]">
          <div 
            className="w-full h-full bg-cover bg-center"
            style={{ backgroundImage: `url(${card.imageUrl})` }}
          />
          {/* Badge */}
          <div 
            className="absolute top-3 md:top-[22px] left-3 md:left-[11px] px-6 md:px-11 py-1.5 md:py-2 rounded-full backdrop-blur-md"
            style={{ backgroundColor: 'rgba(246, 242, 233, 0.2)' }}
          >
            <span 
              className="text-sm md:text-base font-semibold"
              style={{ color: '#F6F2E9' }}
            >
              Hôtel
            </span>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="p-5 md:p-8 flex flex-col gap-2 md:gap-4">
        <h3
          className="text-xl md:text-2xl lg:text-3xl leading-[130%]"
          style={{ 
            fontFamily: theme.fonts.heading,
            color: theme.colors.primary,
          }}
        >
          {card.name}
        </h3>
        {card.subtitle && (
          <p
            className="text-sm md:text-base leading-[150%] uppercase"
            style={{ 
              fontFamily: theme.fonts.body,
              color: theme.colors.primary,
              letterSpacing: '-0.03em',
            }}
          >
            {card.subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
