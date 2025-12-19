# RSVP Page Components

## Overview

Components for the RSVP form builder page. Allows users to customize their wedding RSVP form with different themes and share it with guests.

## Components

### `page-header.tsx`
Top header with greeting and notification buttons. Shared layout component.

### `rsvp-builder.tsx`
Main container component that orchestrates the form builder. Manages:
- Active tab state (customize/preview)
- Panel visibility toggle (via tune icon button)
- Form configuration state including theme selection
- View switching between customize mode and share/preview mode

### `rsvp-form-preview.tsx`
Live preview of the RSVP form (shown in "Personnaliser" mode). Displays themed form with:
- Form title and subtitle
- Coordinates section (name, email, phone)
- Attendance question with radio options
- Add question button
- Dynamic theming based on selected theme

### `rsvp-customize-panel.tsx`
Right-side customization panel (shown in "Personnaliser" mode) with:
- Theme selector dropdown
- Cover image upload area
- Helper text

### `rsvp-share-view.tsx`
Share and preview view (shown in "Aperçu" mode) with:
- Share link input with copy button
- QR code with download option
- Embed checkbox
- Social sharing buttons (Messenger, Instagram, WhatsApp, Mail)
- Link preview card

### `rsvp-themes.ts`
Theme configuration system. Contains theme definitions with:
- Colors (background, headings, text, inputs)
- Font families
- Component styling tokens

## Available Themes

### Élégant (default)
- Background: Cream (`#FFFCF5`)
- Headings: Instrument Serif font, dark color
- Inputs: Cream background with subtle border
- Dot indicators: Beige (`#B7AE98`)

### Dolce Vita
- Background: Yellow/Gold (`#FCEEAF`)
- Headings: Anton/Impact font, dark green (`#2B6634`)
- Inputs: Semi-transparent white (`rgba(255,255,255,0.6)`)
- Dot indicators: Semi-transparent white
- Required badge: Light blue (`#C6DEF8`)

### Romantique
- Background: Olive green (`#75751E`)
- Headings: IM Fell French Canon font, light peach (`#F6D8CC`)
- Inputs: Semi-transparent white (`rgba(255,255,255,0.6)`)
- Dot indicators: Semi-transparent white
- Required badge: Light pink (`#FFEAE1`) with dark burgundy text (`#370411`)

## View Modes

1. **Personnaliser (Customize)**: Form builder with live themed preview and customization panel
2. **Aperçu (Preview)**: Share view with link, QR code, and social sharing options

## Configuration

```typescript
type FormConfig = {
  theme: string;      // Theme ID: 'elegant' | 'dolce_vita'
  coverImage: string | null;
  title: string;
  subtitle: string;
};
```

## Adding New Themes

1. Add theme definition in `rsvp-themes.ts`
2. Add translation key in `messages/fr.json` and `messages/en.json` under `rsvp.builder.panel.themes`
3. Add option in `rsvp-customize-panel.tsx` theme selector
