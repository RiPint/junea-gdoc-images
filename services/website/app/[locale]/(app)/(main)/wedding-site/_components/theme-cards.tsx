'use client';

import { ThemeCards as SharedThemeCards, type ThemeCardConfig } from '@/components/theme-cards/theme-cards';
import type { WeddingSiteTheme } from '@/hooks/use-wedding-site';

type ThemeCardsProps = {
  selectedTheme: WeddingSiteTheme;
  onSelect: (theme: WeddingSiteTheme) => void;
};

const THEMES: ThemeCardConfig[] = [
  {
    id: 'romantique',
    name: 'Source Serif Pro',
    titleFont: 'Source Serif Pro',
    bodyFont: 'Suisse Int\'l',
    colors: ['#695D23', '#ABB3C6', '#FFEAE1', '#EDC6E7', '#490013'],
  },
  {
    id: 'boheme',
    name: 'Source Serif Pro',
    titleFont: 'The Qualified',
    bodyFont: 'Montserrat',
    colors: ['#5D6623', '#D4DA93', '#F1F1D1', '#CA7783', '#8A3942'],
  },
  {
    id: 'dolce_vita',
    name: 'Tilt Warp',
    titleFont: 'Tilt Warp',
    bodyFont: 'Satoshi',
    colors: ['#8096C5', '#B2BCC6', '#F4F4E0', '#E55133', '#F8AF14'],
  },
  {
    id: 'elegant',
    name: 'Instrument Serif',
    titleFont: 'Instrument Serif',
    bodyFont: 'Poppins',
    colors: ['#F6F2E9', '#000000', '#E2D3B2'],
  },
];

export function ThemeCards({ selectedTheme, onSelect }: ThemeCardsProps) {
  return (
    <SharedThemeCards
      themes={THEMES}
      selectedTheme={selectedTheme}
      onSelect={(id) => onSelect(id as WeddingSiteTheme)}
    />
  );
}
