import type { ThemeConfig } from '@/lib/wedding-site-themes';
import type { WeddingSiteStructure } from '@junea/database';
import { EditableField } from '../editable-field';

type ProgrammeSectionProps = {
  config: WeddingSiteStructure['programme'];
  theme: ThemeConfig;
};

export function ProgrammeSection({ config, theme }: ProgrammeSectionProps) {
  const events = config.events || [];
  const isLastEvent = (index: number) => index === events.length - 1;

  return (
    <section
      id="programme"
      className="w-full px-5 md:px-16 py-16 md:py-28 flex flex-col items-center gap-8 md:gap-20"
      style={{ backgroundColor: theme.colors.secondary }}
    >
      <div className="w-full max-w-[1280px] flex flex-col lg:flex-row gap-8 lg:gap-20">
        {/* Left Column - Title */}
        <div className="w-full lg:w-[600px] flex flex-col gap-6 lg:gap-8 shrink-0">
          <div className="flex flex-col gap-4">
            <EditableField
              sectionId="programme"
              fieldId="tagline"
              value={config.tagline || ''}
              label="Sous-titre"
              placeholder="PROGRAMME"
            >
              <span
                className="text-sm md:text-base font-medium uppercase"
                style={{ 
                  fontFamily: theme.fonts.tagline,
                  color: theme.colors.primary,
                }}
              >
                {config.tagline || 'PROGRAMME'}
              </span>
            </EditableField>
            
            <EditableField
              sectionId="programme"
              fieldId="title"
              value={config.title || ''}
              label="Titre"
              placeholder="Découvrez le programme du Mariage"
            >
              <h2
                className="text-3xl md:text-4xl lg:text-5xl leading-[120%]"
                style={{ 
                  fontFamily: theme.fonts.heading,
                  color: theme.colors.primary,
                  letterSpacing: '-0.03em',
                }}
              >
                {config.title || 'Découvrez le programme du Mariage'}
              </h2>
            </EditableField>
          </div>

          <EditableField
            sectionId="programme"
            fieldId="buttonText"
            value={config.buttonText || ''}
            label="Texte du bouton"
            placeholder="Je confirme ma venue"
          >
            <button
              className="w-fit px-6 py-3 text-sm md:text-base transition-opacity hover:opacity-90"
              style={{ 
                fontFamily: theme.fonts.heading,
                fontStyle: 'italic',
                backgroundColor: 'transparent',
                color: theme.colors.primary,
                border: `1px solid ${theme.colors.primary}`,
              }}
            >
              {config.buttonText || 'Je confirme ma venue'}
            </button>
          </EditableField>
        </div>

        {/* Right Column - Timeline */}
        <div className="flex-1 flex flex-col gap-4">
          {events.map((event, index) => (
            <TimelineItem
              key={index}
              eventIndex={index}
              time={event.time}
              title={event.title}
              description={event.description}
              theme={theme}
              showDivider={!isLastEvent(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

type TimelineItemProps = {
  eventIndex: number;
  time: string;
  title: string;
  description: string;
  theme: ThemeConfig;
  showDivider: boolean;
};

function TimelineItem({ eventIndex, time, title, description, theme, showDivider }: TimelineItemProps) {
  return (
    <div className="flex gap-6 md:gap-10">
      {/* Time Column */}
      <div className="w-[60px] md:w-[88px] flex flex-col items-center gap-4">
        <EditableField
          sectionId="programme"
          fieldId={`events.${eventIndex}.time`}
          value={time}
          label={`Heure de l'événement ${eventIndex + 1}`}
          placeholder="14h00"
        >
          <span
            className="text-xl md:text-3xl leading-[140%] text-center"
            style={{ 
              fontFamily: theme.fonts.heading,
              color: theme.colors.primary,
            }}
          >
            {time}
          </span>
        </EditableField>
        {showDivider && (
          <div 
            className="w-0.5 h-[60px] md:h-[100px]"
            style={{ backgroundColor: theme.colors.primary }}
          />
        )}
      </div>

      {/* Content Column */}
      <div className="flex-1 flex flex-col gap-2 md:gap-4">
        <EditableField
          sectionId="programme"
          fieldId={`events.${eventIndex}.title`}
          value={title}
          label={`Titre de l'événement ${eventIndex + 1}`}
          placeholder="Cérémonie"
        >
          <h3
            className="text-xl md:text-3xl leading-[140%]"
            style={{ 
              fontFamily: theme.fonts.heading,
              color: theme.colors.primary,
            }}
          >
            {title}
          </h3>
        </EditableField>
        
        <EditableField
          sectionId="programme"
          fieldId={`events.${eventIndex}.description`}
          value={description || ''}
          label={`Description de l'événement ${eventIndex + 1}`}
          placeholder="Description de l'événement..."
          inputType="textarea"
        >
          <p
            className="text-sm md:text-base leading-[150%] uppercase"
            style={{ 
              fontFamily: theme.fonts.body,
              color: theme.colors.primary,
              letterSpacing: '-0.03em',
            }}
          >
            {description || 'Description'}
          </p>
        </EditableField>
      </div>
    </div>
  );
}
