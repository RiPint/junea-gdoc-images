# ThemeCards

Visual theme selector displaying color swatches and font previews in horizontal scrollable cards.

## Props

- `themes: ThemeCardConfig[]` — Array of theme configs with id, name, titleFont, bodyFont, colors
- `selectedTheme: string` — Currently selected theme ID
- `onSelect: (themeId: string) => void` — Callback when theme is selected

## Usage

Shared between RSVP builder and wedding-site builder customize panels.

```tsx
import { ThemeCards, type ThemeCardConfig } from '@/components/theme-cards/theme-cards';

const themes: ThemeCardConfig[] = [
  { id: 'elegant', name: 'Instrument Serif', titleFont: 'Instrument Serif', bodyFont: 'Poppins', colors: ['#F6F2E9', '#000000', '#E2D3B2'] },
];

<ThemeCards themes={themes} selectedTheme="elegant" onSelect={handleSelect} />
```
