'use client';

import { ThemeCards as SharedThemeCards, type ThemeCardConfig } from '@/components/theme-cards/theme-cards';
import type { WeddingSiteTheme } from '@/hooks/use-wedding-site';

type ThemeCardsProps = {
  selectedTheme: WeddingSiteTheme | string | null;
  onSelect: (theme: WeddingSiteTheme) => void;
};

const THEMES: ThemeCardConfig[] = [
  {
    id: 'elegant',
    name: 'Instrument Serif',
    titleFont: 'Instrument Serif',
    bodyFont: 'Satoshi',
    colors: ['#F6F2E9', '#000000', '#E2D3B2'],
  },
  {
    id: 'dolce_vita',
    name: 'Anton',
    titleFont: 'Anton',
    bodyFont: 'Satoshi',
    colors: ['#F4F4E0', '#8096C5', '#E55133'],
  },
  {
    id: 'romantique',
    name: 'IM Fell French Canon',
    titleFont: 'IM Fell French Canon',
    bodyFont: 'Satoshi',
    colors: ['#FFEAE1', '#490013', '#695D23'],
  },
  {
    id: 'boheme',
    name: 'Just Another Hand',
    titleFont: 'Just Another Hand',
    bodyFont: 'Satoshi',
    colors: ['#F1F1D1', '#5D6623', '#8A3942'],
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
