'use client';

export type ThemeCardConfig = {
  id: string;
  name: string;
  titleFont: string;
  bodyFont: string;
  colors: string[];
};

type ThemeCardsProps = {
  themes: ThemeCardConfig[];
  selectedTheme: string;
  onSelect: (themeId: string) => void;
};

export function ThemeCards({ themes, selectedTheme, onSelect }: ThemeCardsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {themes.map((theme) => (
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
  theme: ThemeCardConfig;
  isSelected: boolean;
  onSelect: () => void;
};

function ThemeCard({ theme, isSelected, onSelect }: ThemeCardProps) {
  const isMinimal = theme.colors.length <= 3;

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
              width: isMinimal ? '29px' : '17.27px',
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
