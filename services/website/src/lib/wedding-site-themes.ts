import { DEFAULT_SECTION_ORDER, type WeddingSiteTheme, type WeddingSiteStructure } from '@junea/database';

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
      primary: '#0F0F0F',
      secondary: '#FAF4E7',
      background: '#FFFCF5',
      text: '#0F0F0F',
      textMuted: '#0F0F0F',
      buttonBg: '#0F0F0F',
      buttonText: '#F6F2E9',
      cardBg: '#FFFCF5',
    },
    fonts: {
      heading: "'Instrument Serif', serif",
      body: "'Roboto', sans-serif",
      tagline: "'Inter', sans-serif",
    },
  },
  boheme: {
    id: 'boheme',
    name: 'Bohème',
    colors: {
      primary: '#465036',
      secondary: '#F8DEC5',
      background: '#F8F5EC',
      text: '#465036',
      textMuted: '#465036',
      buttonBg: '#465036',
      buttonText: '#F8F5EC',
      cardBg: '#EFCCAB',
    },
    fonts: {
      heading: "'Just Another Hand', cursive",
      body: "'Roboto', sans-serif",
      tagline: "'Inter', sans-serif",
    },
  },
};

export const weddingSiteThemePresets: Record<WeddingSiteTheme, {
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

export function getThemeConfig(theme: WeddingSiteTheme): ThemeConfig {
  return THEMES[theme] || THEMES.elegant;
}

function getInitials(coupleName: string): string {
  const names = coupleName.split('&').map(n => n.trim());
  if (names.length === 2 && names[0] && names[1]) {
    return `${names[0][0].toUpperCase()}&${names[1][0].toUpperCase()}`;
  }
  return coupleName.slice(0, 3).toUpperCase();
}

export function getDefaultStructure(coupleName?: string): WeddingSiteStructure {
  const logoText = coupleName ? getInitials(coupleName) : 'Y&L';
  const headerTitle = coupleName ? `${coupleName} se marient !` : '';

  return {
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    navbar: {
      enabled: true,
      logoText,
    },
    header: {
      enabled: true,
      title: headerTitle,
      subtitle: '',
      rsvpDeadline: '',
      rsvpButtonText: 'Je confirme ma venue',
      coverImage: null,
      coverImageHeight: 200,
      coverImagePosition: 'center',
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
      tagline: 'Liste de mariage',
      title: 'Votre présence est déjà le plus beau cadeau',
      description: '',
      buttonText: 'Découvrir la liste',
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
