'use client';

import type { WeddingSite, WeddingSiteStructure, WeddingSiteTheme } from '@junea/database';
import { getThemeConfig, type ThemeConfig } from '@/lib/wedding-site-themes';
import { NavbarSection } from './sections/navbar-section';
import { HeaderSection } from './sections/header-section';
import { ProgrammeSection } from './sections/programme-section';
import { LocationsSection } from './sections/locations-section';
import { ThemeDisplaySection } from './sections/theme-display-section';
import { GiftSection } from './sections/gift-section';
import { AccommodationSection } from './sections/accommodation-section';
import { FaqSection } from './sections/faq-section';
import { FooterSection } from './sections/footer-section';

type WeddingSiteDisplayProps = {
  site: WeddingSite;
};

export function WeddingSiteDisplay({ site }: WeddingSiteDisplayProps) {
  const theme = getThemeConfig((site.theme as WeddingSiteTheme) || 'elegant');
  const structure = site.siteStructure as WeddingSiteStructure | null;

  if (!structure) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <p className="text-neutral-500">No content configured yet.</p>
      </div>
    );
  }

  return (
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
        <HeaderSection config={structure.header} theme={theme} />
      )}

      {structure.programme?.enabled && (
        <ProgrammeSection config={structure.programme} theme={theme} />
      )}

      {structure.locations?.enabled && (
        <LocationsSection config={structure.locations} theme={theme} />
      )}

      {structure.themeSection?.enabled && (
        <ThemeDisplaySection config={structure.themeSection} theme={theme} />
      )}

      {structure.gift?.enabled && (
        <GiftSection config={structure.gift} theme={theme} />
      )}

      {structure.accommodation?.enabled && (
        <AccommodationSection config={structure.accommodation} theme={theme} />
      )}

      {structure.faq?.enabled && (
        <FaqSection config={structure.faq} theme={theme} />
      )}

      {structure.footer?.enabled && (
        <FooterSection config={structure.footer} theme={theme} />
      )}
    </div>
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
