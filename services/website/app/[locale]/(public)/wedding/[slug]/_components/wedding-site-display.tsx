'use client';

import type { WeddingSite, WeddingSiteStructure, WeddingSiteTheme } from '@junea/database';
import { getThemeConfig } from '@/lib/wedding-site-themes';
import { NavbarSection } from './sections/navbar-section';
import { HeaderSection } from './sections/header-section';
import { ProgrammeSection } from './sections/programme-section';
import { LocationsSection } from './sections/locations-section';
import { ThemeDisplaySection } from './sections/theme-display-section';
import { GiftSection } from './sections/gift-section';
import { AccommodationSection } from './sections/accommodation-section';
import { FaqSection } from './sections/faq-section';
import { FooterSection } from './sections/footer-section';
import { EditorSectionWrapper, useEditorMode } from './editor-section-wrapper';
import { EditModeProvider } from './edit-mode-context';

type WeddingSiteDisplayProps = {
  site: WeddingSite;
  /** Whether edit mode is enabled (via URL param or owner status) */
  isEditMode?: boolean;
  /** Whether the current user is the owner of this site */
  isOwner?: boolean;
  /** Cagnotte token for the gift section link */
  cagnotteToken?: string | null;
};

export function WeddingSiteDisplay({
  site,
  isEditMode = false,
  isOwner = false,
  cagnotteToken,
}: WeddingSiteDisplayProps) {
  const baseTheme = getThemeConfig((site.theme as WeddingSiteTheme) || 'elegant');
  const structure = site.siteStructure as WeddingSiteStructure | null;

  // Merge user overrides on top of base theme
  const theme = {
    ...baseTheme,
    fonts: {
      ...baseTheme.fonts,
      ...(site.titleFont ? { heading: `'${site.titleFont}'`, body: `'${site.titleFont}'` } : {}),
    },
    colors: {
      ...baseTheme.colors,
      ...(site.backgroundColor ? { background: site.backgroundColor } : {}),
      ...(site.textColor ? { text: site.textColor, textMuted: site.textColor, primary: site.textColor } : {}),
      ...(site.accentColor ? { buttonBg: site.accentColor } : {}),
    },
  };
  const isEditorMode = useEditorMode();
  
  // Edit mode is enabled if:
  // 1. isEditMode prop is true (from URL param)
  // 2. OR in editor mode (iframe from builder)
  // 3. AND (isOwner OR in iframe editor mode)
  const canEdit = (isEditMode || isEditorMode) && (isOwner || isEditorMode);

  if (!structure) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <p className="text-neutral-500">No content configured yet.</p>
      </div>
    );
  }

  return (
    <EditModeProvider isEditMode={canEdit} isOwner={isOwner}>
      <div 
        className="min-h-screen flex flex-col"
        style={{ 
          fontFamily: theme.fonts.body,
          backgroundColor: theme.colors.background,
        }}
      >
        {structure.navbar?.enabled && (
          <NavbarSection 
            config={structure.navbar} 
            theme={theme}
            navItems={getNavItems(structure)}
          />
        )}

        {structure.header?.enabled && (
          <EditorSectionWrapper sectionId="header" isEditorMode={isEditorMode}>
            <HeaderSection config={structure.header} theme={theme} />
          </EditorSectionWrapper>
        )}

        {structure.programme?.enabled && (
          <EditorSectionWrapper sectionId="programme" isEditorMode={isEditorMode}>
            <ProgrammeSection config={structure.programme} theme={theme} />
          </EditorSectionWrapper>
        )}

        {structure.locations?.enabled && (
          <EditorSectionWrapper sectionId="locations" isEditorMode={isEditorMode}>
            <LocationsSection config={structure.locations} theme={theme} />
          </EditorSectionWrapper>
        )}

        {structure.themeSection?.enabled && (
          <EditorSectionWrapper sectionId="themeSection" isEditorMode={isEditorMode}>
            <ThemeDisplaySection config={structure.themeSection} theme={theme} />
          </EditorSectionWrapper>
        )}

        {structure.gift?.enabled && (
          <EditorSectionWrapper sectionId="gift" isEditorMode={isEditorMode}>
            <GiftSection config={structure.gift} theme={theme} cagnotteToken={cagnotteToken} />
          </EditorSectionWrapper>
        )}

        {structure.accommodation?.enabled && (
          <EditorSectionWrapper sectionId="accommodation" isEditorMode={isEditorMode}>
            <AccommodationSection config={structure.accommodation} theme={theme} />
          </EditorSectionWrapper>
        )}

        {structure.faq?.enabled && (
          <EditorSectionWrapper sectionId="faq" isEditorMode={isEditorMode}>
            <FaqSection config={structure.faq} theme={theme} />
          </EditorSectionWrapper>
        )}

        {structure.footer?.enabled && (
          <EditorSectionWrapper sectionId="footer" isEditorMode={isEditorMode}>
            <FooterSection config={structure.footer} theme={theme} />
          </EditorSectionWrapper>
        )}
      </div>
    </EditModeProvider>
  );
}

function getNavItems(structure: WeddingSiteStructure): string[] {
  const items: string[] = [];
  if (structure.programme?.enabled) items.push('Programme');
  if (structure.locations?.enabled) items.push("Lieu & Accès");
  if (structure.gift?.enabled) items.push('Cadeau');
  if (structure.themeSection?.enabled) items.push('Thèmes');
  if (structure.accommodation?.enabled) items.push('Hébergement');
  return items;
}
