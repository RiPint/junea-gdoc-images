import type { ThemeCardConfig } from '@/components/theme-cards/theme-cards';

export const CAGNOTTE_THEMES: ThemeCardConfig[] = [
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

export const cagnotteThemePresets: Record<string, {
  font: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
}> = {
  elegant:    { font: 'Instrument Serif',    backgroundColor: '#F6F2E9', textColor: '#000000', accentColor: '#E2D3B2' },
  dolce_vita: { font: 'Anton',               backgroundColor: '#F4F4E0', textColor: '#8096C5', accentColor: '#E55133' },
  romantique: { font: 'IM Fell French Canon', backgroundColor: '#FFEAE1', textColor: '#490013', accentColor: '#695D23' },
  boheme:     { font: 'Just Another Hand',    backgroundColor: '#F1F1D1', textColor: '#5D6623', accentColor: '#8A3942' },
};
