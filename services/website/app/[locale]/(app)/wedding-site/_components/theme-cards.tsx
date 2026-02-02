'use client';

import type { WeddingSiteTheme } from '@/hooks/use-wedding-site';

type ThemeCardsProps = {
  selectedTheme: WeddingSiteTheme;
  onSelect: (theme: WeddingSiteTheme) => void;
};

type ThemeConfig = {
  id: WeddingSiteTheme;
  name: string;
  titleFont: string;
  bodyFont: string;
  colors: string[];
};

const THEMES: ThemeConfig[] = [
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
    <div className="flex gap-2 overflow-x-auto pb-1">
      {THEMES.map((theme) => (
        <ThemeCard
          key={theme.id}
          theme={theme}
          isSelected={selectedTheme === theme.id}
          onSelect={() => onSelect(theme.id)}
        />
      ))}
    </div>
  );
}

type ThemeCardProps = {
  theme: ThemeConfig;
  isSelected: boolean;
  onSelect: () => void;
};

function ThemeCard({ theme, isSelected, onSelect }: ThemeCardProps) {
  const isElegant = theme.id === 'elegant';
  
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex-shrink-0 w-[113px] h-[133px] rounded-xl border transition-all ${
        isSelected 
          ? 'border-neutral-800 ring-1 ring-neutral-800' 
          : 'border-[#E5DFD1] hover:border-neutral-400'
      } bg-cream-50 overflow-hidden`}
    >
      {/* Color Swatches */}
      <div className="flex gap-0.5 p-2 h-[85px]">
        {theme.colors.map((color, index) => (
          <div
            key={index}
            className="flex-1 rounded"
            style={{ 
              backgroundColor: color,
              width: isElegant ? '29px' : '17.27px',
            }}
          />
        ))}
      </div>
      
      {/* Font Names */}
      <div className="px-2 pb-2 text-left">
        <p 
          className="text-[14px] font-semibold leading-[150%] text-black truncate"
          style={{ fontFamily: theme.titleFont }}
        >
          {theme.name}
        </p>
        <p 
          className="text-[10px] leading-[150%] text-black/60 truncate"
          style={{ fontFamily: theme.bodyFont }}
        >
          {theme.bodyFont}
        </p>
      </div>
    </button>
  );
}
