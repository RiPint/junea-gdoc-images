import type { ThemeConfig } from '@/lib/wedding-site-themes';
import type { WeddingSiteStructure } from '@junea/database';
import { EditableField } from '../editable-field';

type HeaderSectionProps = {
  config: WeddingSiteStructure['header'];
  theme: ThemeConfig;
};

const VALID_POSITIONS = new Set(['top', 'center', 'bottom']);

export function HeaderSection({ config, theme }: HeaderSectionProps) {
  const coverHeight = Math.max(80, Math.min(400, config.coverImageHeight || 200));
  const coverPosition = VALID_POSITIONS.has(config.coverImagePosition) ? config.coverImagePosition : 'center';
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
            <EditableField
              sectionId="header"
              fieldId="title"
              value={config.title || ''}
              label="Titre principal"
              placeholder="Léa & Yohan se disent oui !"
            >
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
            </EditableField>
            
            <EditableField
              sectionId="header"
              fieldId="subtitle"
              value={config.subtitle || ''}
              label="Sous-titre"
              placeholder="Le 12 juillet 2025, Mas du Gret"
            >
              <p
                className="text-sm md:text-lg leading-[150%] text-center uppercase"
                style={{ 
                  fontFamily: theme.fonts.tagline,
                  color: theme.colors.text,
                  letterSpacing: '-0.03em',
                }}
              >
                {config.subtitle || 'Date et lieu du mariage'}
              </p>
            </EditableField>
          </div>

          {/* RSVP Button */}
          <EditableField
            sectionId="header"
            fieldId="rsvpButtonText"
            value={config.rsvpButtonText || ''}
            label="Texte du bouton RSVP"
            placeholder="Je confirme ma venue"
          >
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
          </EditableField>

          {/* RSVP Deadline */}
          <EditableField
            sectionId="header"
            fieldId="rsvpDeadline"
            value={config.rsvpDeadline || ''}
            label="Date limite RSVP"
            placeholder="Merci de confirmer avant le 12 mars 2025"
          >
            <p
              className="text-sm md:text-lg leading-[120%] text-center"
              style={{ 
                fontFamily: theme.fonts.heading,
                color: theme.colors.text,
                letterSpacing: '-0.03em',
              }}
            >
              {config.rsvpDeadline || 'Date limite de réponse'}
            </p>
          </EditableField>
        </div>

        {/* Cover Image */}
        {config.coverImage && (
          <EditableField
            sectionId="header"
            fieldId="coverImage"
            value={config.coverImage || ''}
            label="Image de couverture (URL)"
            placeholder="https://example.com/image.jpg"
            inputType="url"
            className="w-full"
          >
            <div
              className="w-full rounded-[16px] md:rounded-[20px] bg-cover"
              style={{
                backgroundImage: `url(${config.coverImage})`,
                height: `${coverHeight}px`,
                backgroundPosition: coverPosition,
              }}
            />
          </EditableField>
        )}
      </div>
    </section>
  );
}
