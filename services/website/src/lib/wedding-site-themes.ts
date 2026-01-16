import type { WeddingSiteTheme, WeddingSiteStructure } from '@junea/database';

export type ThemeConfig = {
  id: WeddingSiteTheme;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    textMuted: string;
    buttonBg: string;
    buttonText: string;
    cardBg: string;
  };
  fonts: {
    heading: string;
    body: string;
    tagline: string;
  };
};

export const THEMES: Record<WeddingSiteTheme, ThemeConfig> = {
  dolce_vita: {
    id: 'dolce_vita',
    name: 'Dolce Vita',
    colors: {
      primary: '#2B6634',
      secondary: '#C6DEF8',
      background: '#FCEEAF',
      text: '#2B6634',
      textMuted: '#2B6634',
      buttonBg: '#2B6634',
      buttonText: '#F6F2E9',
      cardBg: '#DAECFF',
    },
    fonts: {
      heading: "'Impact', sans-serif",
      body: "'Roboto', sans-serif",
      tagline: "'Inter', sans-serif",
    },
  },
  romantique: {
    id: 'romantique',
    name: 'Romantique',
    colors: {
      primary: '#370411',
      secondary: '#FFEAE1',
      background: '#75751E',
      text: '#F6D8CC',
      textMuted: '#F6D8CC',
      buttonBg: '#F6D8CC',
      buttonText: '#75751E',
      cardBg: '#F7DED3',
    },
    fonts: {
      heading: "'IM FELL French Canon', serif",
      body: "'Roboto', sans-serif",
      tagline: "'Inter', sans-serif",
    },
  },
  elegant: {
    id: 'elegant',
    name: 'Élégant',
    colors: {
      primary: '#1A1A1A',
      secondary: '#F5F5F0',
      background: '#FFFFFF',
      text: '#1A1A1A',
      textMuted: '#666666',
      buttonBg: '#1A1A1A',
      buttonText: '#FFFFFF',
      cardBg: '#F5F5F0',
    },
    fonts: {
      heading: "'Playfair Display', serif",
      body: "'Inter', sans-serif",
      tagline: "'Inter', sans-serif",
    },
  },
  boheme: {
    id: 'boheme',
    name: 'Bohème',
    colors: {
      primary: '#8B4513',
      secondary: '#FDF5E6',
      background: '#FAF0E6',
      text: '#5D4037',
      textMuted: '#8D6E63',
      buttonBg: '#8B4513',
      buttonText: '#FDF5E6',
      cardBg: '#FFF8DC',
    },
    fonts: {
      heading: "'Cormorant Garamond', serif",
      body: "'Lato', sans-serif",
      tagline: "'Lato', sans-serif",
    },
  },
};

export function getThemeConfig(theme: WeddingSiteTheme): ThemeConfig {
  return THEMES[theme] || THEMES.elegant;
}

export function getDefaultStructure(): WeddingSiteStructure {
  return {
    navbar: {
      enabled: true,
      logoText: 'Y&L',
    },
    header: {
      enabled: true,
      title: '',
      subtitle: '',
      rsvpDeadline: '',
      rsvpButtonText: 'Je confirme ma venue',
      coverImage: null,
    },
    programme: {
      enabled: false,
      tagline: 'Programme',
      title: 'Découvrez le programme du Mariage',
      buttonText: 'Je confirme ma venue',
      events: [
        { time: '14h00', title: 'Cérémonie', description: '' },
        { time: '16h00', title: 'Cocktail', description: '' },
        { time: '19h30', title: 'Dîner & soirée', description: '' },
      ],
    },
    locations: {
      enabled: false,
      tagline: 'Lieu & Accès',
      title: 'Retrouvez ici toutes les informations pour nous rejoindre',
      ceremony: {
        label: 'Cérémonie',
        address: '',
        city: '',
        mapsUrl: null,
      },
      reception: {
        label: 'Réception',
        address: '',
        city: '',
        mapsUrl: null,
      },
    },
    themeSection: {
      enabled: false,
      tagline: 'Thème',
      title: 'Des couleurs joyeuses et des touches fleuries',
      description: '',
    },
    gift: {
      enabled: false,
      tagline: 'Cagnotte',
      title: 'Votre présence est déjà le plus beau cadeau',
      description: '',
      buttonText: 'Découvrir la cagnotte',
      imageUrl: null,
    },
    accommodation: {
      enabled: false,
      tagline: 'Hébergement',
      title: 'Où dormir à proximité',
      description: '',
      cards: [],
    },
    faq: {
      enabled: false,
      tagline: 'FAQ',
      title: 'Quelques infos en plus',
      description: '',
      items: [],
    },
    footer: {
      enabled: true,
      text: 'Créé avec amour grâce à Junea.',
    },
  };
}
