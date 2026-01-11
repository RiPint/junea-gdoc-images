export type RsvpTheme = {
  id: string;
  name: string;
  background: string;
  headingFont: string;
  headingSize: string;
  sectionHeadingSize: string;
  headingColor: string;
  subtitleFont: string;
  subtitleColor: string;
  inputBackground: string;
  inputBorder: string;
  dragHandleColor: string;
  requiredBadgeBackground: string;
  requiredBadgeTextColor: string;
  addButtonBackground: string;
  addButtonBorder: string;
  addButtonTextColor: string;
};

export const rsvpThemes: Record<string, RsvpTheme> = {
  elegant: {
    id: 'elegant',
    name: 'Élégant',
    background: '#FFFCF5',
    headingFont: 'font-serif',
    headingSize: 'text-[32px]',
    sectionHeadingSize: 'text-2xl',
    headingColor: '#2A2825',
    subtitleFont: 'font-sans',
    subtitleColor: '#2A2825',
    inputBackground: 'bg-cream-50',
    inputBorder: 'border-[#E5DFD1]',
    dragHandleColor: '#B7AE98',
    requiredBadgeBackground: 'bg-[#B7AE98]',
    requiredBadgeTextColor: 'text-neutral-900',
    addButtonBackground: 'bg-cream-50/50',
    addButtonBorder: 'border-[#E5DFD1]',
    addButtonTextColor: 'text-neutral-400',
  },
  dolce_vita: {
    id: 'dolce_vita',
    name: 'Dolce Vita',
    background: '#FCEEAF',
    headingFont: 'font-impact',
    headingSize: 'text-[32px]',
    sectionHeadingSize: 'text-2xl',
    headingColor: '#2B6634',
    subtitleFont: 'font-sans',
    subtitleColor: '#2B6634',
    inputBackground: 'bg-white/60',
    inputBorder: 'border-[#E5DFD1]',
    dragHandleColor: 'rgba(255,255,255,0.8)',
    requiredBadgeBackground: 'bg-[#C6DEF8]',
    requiredBadgeTextColor: 'text-[#2B6634]',
    addButtonBackground: 'bg-cream-50/50',
    addButtonBorder: 'border-[#E5DFD1]',
    addButtonTextColor: 'text-neutral-400',
  },
  romantique: {
    id: 'romantique',
    name: 'Romantique',
    background: '#75751E',
    headingFont: 'font-romantic',
    headingSize: 'text-[32px]',
    sectionHeadingSize: 'text-2xl',
    headingColor: '#F6D8CC',
    subtitleFont: 'font-sans',
    subtitleColor: '#F6D8CC',
    inputBackground: 'bg-white/60',
    inputBorder: 'border-[#E5DFD1]',
    dragHandleColor: 'rgba(255,255,255,0.8)',
    requiredBadgeBackground: 'bg-[#FFEAE1]',
    requiredBadgeTextColor: 'text-[#370411]',
    addButtonBackground: 'bg-cream-50/50',
    addButtonBorder: 'border-[#E5DFD1]',
    addButtonTextColor: 'text-neutral-400',
  },
  boheme: {
    id: 'boheme',
    name: 'Bohème',
    background: '#F8DEC5',
    headingFont: 'font-boheme',
    headingSize: 'text-[48px]',
    sectionHeadingSize: 'text-[36px]',
    headingColor: '#465036',
    subtitleFont: 'font-inter',
    subtitleColor: '#465036',
    inputBackground: 'bg-white/60',
    inputBorder: 'border-[#E5DFD1]',
    dragHandleColor: 'rgba(255,255,255,0.8)',
    requiredBadgeBackground: 'bg-[#FFEAE1]',
    requiredBadgeTextColor: 'text-[#370411]',
    addButtonBackground: 'bg-cream-50/50',
    addButtonBorder: 'border-[#E5DFD1]',
    addButtonTextColor: 'text-neutral-400',
  },
};

export function getTheme(themeId: string): RsvpTheme {
  return rsvpThemes[themeId] || rsvpThemes.elegant;
}
