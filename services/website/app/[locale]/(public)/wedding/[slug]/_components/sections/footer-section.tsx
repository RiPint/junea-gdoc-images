import type { ThemeConfig } from '@/lib/wedding-site-themes';
import type { WeddingSiteStructure } from '@junea/database';

type FooterSectionProps = {
  config: WeddingSiteStructure['footer'];
  theme: ThemeConfig;
};

export function FooterSection({ config, theme }: FooterSectionProps) {
  return (
    <footer
      className="w-full px-16 py-20 flex flex-col items-center gap-20"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="w-full max-w-[1280px] flex flex-col items-center gap-8">
        {/* Divider */}
        <div 
          className="w-full h-px"
          style={{ backgroundColor: theme.colors.text }}
        />

        {/* Credits */}
        <div className="flex items-center gap-6">
          {/* Junea Logo */}
          <svg 
            width="21" 
            height="29" 
            viewBox="0 0 21 29" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path 
              d="M5.5 0H21V29H5.5C2.46243 29 0 26.5376 0 23.5V5.5C0 2.46243 2.46243 0 5.5 0Z" 
              fill={theme.colors.text}
            />
          </svg>
          
          <span
            className="text-2xl leading-[150%]"
            style={{ 
              fontFamily: theme.fonts.heading,
              color: theme.colors.text,
            }}
          >
            {config.text}
          </span>
        </div>
      </div>
    </footer>
  );
}
