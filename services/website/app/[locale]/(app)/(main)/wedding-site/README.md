# Wedding Site Builder

Wedding website builder page that allows users to create and customize their wedding website with a visual editor.

## Components

### Builder Page (`_components/`)
- `page-header.tsx` - Header with greeting, notifications and user avatar
- `wedding-site-builder.tsx` - Main builder container with tabs, theme selection, and preview controls
- `wedding-site-form.tsx` - Configuration form with sections and fields
- `wedding-site-preview.tsx` - Preview iframe container with postMessage communication
- `theme-cards.tsx` - Visual theme selector cards with color swatches and font previews
- `add-section-dropdown.tsx` - Dropdown menu for adding new sections to the wedding site

### Public Wedding Site (`/wedding/[slug]/_components/`)
- `wedding-site-display.tsx` - Main display component that wraps sections with EditorSectionWrapper
- `editor-section-wrapper.tsx` - Wrapper that adds hover highlighting and action bar in editor mode
- `edit-mode-context.tsx` - React context for edit mode state and field update handlers
- `editable-field.tsx` - Inline editable field component with dropdown editor popup

## Features

### Visual Editor
- Toggle between "Personnaliser" (Customize) and "Sécurité & accès" (Security & Access) tabs
- Theme selector cards with color palette previews (Romantique, Bohème, Dolce Vita, Élégant)
- Font dropdowns for title and body text customization
- Color pickers for background and text colors
- Device mode switcher (desktop/mobile) in preview
- Live iframe preview of the public wedding page

### Inline Field Editing
Click on any editable field in the preview to edit it directly:

1. **Activation Conditions**:
   - In builder preview iframe: Always enabled (`?edit=true` URL param)
   - On direct visit to `/wedding/[slug]`: Only if logged in AND owner of the wedding
   - External/non-logged-in users: Never enabled

2. **How It Works**:
   - Editable fields show a dashed border and edit icon on hover
   - Clicking opens a dropdown popup positioned intelligently (above/below based on space)
   - Enter to save, Escape to cancel
   - Changes are saved via postMessage to the builder or directly to API

3. **Field Types**:
   - `text` - Single line input (default)
   - `textarea` - Multi-line input (Cmd+Enter to save)
   - `url` - URL input validation

### Section Highlighting (Inside Iframe)
The section highlighting works via **postMessage communication** between the builder and the iframe:

1. **Builder → Iframe**: `EDITOR_MODE_INIT` - Tells the iframe to enable editor mode
2. **Iframe → Builder**: `EDITOR_MODE_READY` - Confirms editor mode is active
3. **Iframe → Builder**: `SECTION_HOVER` - Reports which section is being hovered
4. **Iframe → Builder**: `SECTION_MOVE` - Requests to move a section up/down
5. **Iframe → Builder**: `SECTION_DELETE` - Requests to delete a section
6. **Iframe → Builder**: `FIELD_UPDATE` - Reports an inline field edit

### Section Action Bar
When hovering a section in the preview, a floating action bar appears with:
- Move up button
- Move down button
- Delete button

### Add Section
- "Ajouter une section" (Add section) button at bottom of preview
- Dropdown with section type options (En-tête, Programme, Lieux, Cadeau, Thèmes, Hébergements, FAQ)
- Mini preview for each section type

### Security & Visibility
- Publish/Unpublish toggle for site visibility
- Clear descriptions for each visibility option

## Using EditableField in Sections

To make a field editable in a section component:

```tsx
import { EditableField } from '../editable-field';

// Simple field
<EditableField
  sectionId="header"
  fieldId="title"
  value={config.title || ''}
  label="Titre principal"
  placeholder="Léa & Yohan se disent oui !"
>
  <h1>{config.title || 'Default title'}</h1>
</EditableField>

// Nested field (e.g., in an array)
<EditableField
  sectionId="programme"
  fieldId={`events.${index}.title`}
  value={event.title}
  label={`Event ${index + 1} title`}
>
  <span>{event.title}</span>
</EditableField>

// Textarea field
<EditableField
  sectionId="gift"
  fieldId="description"
  value={config.description || ''}
  inputType="textarea"
  label="Description"
>
  <p>{config.description}</p>
</EditableField>
```

## Route

`/wedding-site` - Wedding website builder page

## Database Schema

The `wedding_sites` table stores website configuration:
- `id` (uuid) - Primary key
- `wedding_id` (integer) - Foreign key to weddings table (unique, one site per wedding)
- `slug` (varchar) - URL slug for public access (unique)
- `is_published` (boolean) - Whether the site is published (default: false)
- `theme` (varchar) - Theme ID (elegant, dolce_vita, romantique, boheme)
- `cover_image` (text) - Cover image URL (default: https://cataas.com/cat)
- `site_structure` (jsonb) - Form configuration data
- `created_at`, `updated_at` - Timestamps

## API Endpoints

- `GET /api/wedding-site` - Get current wedding's site
- `POST /api/wedding-site` - Create new site
- `PATCH /api/wedding-site` - Update existing site
- `GET /api/wedding-site/[slug]` - Get site by slug (public, only if published)

## Public Page

- `/wedding/[slug]` - Public wedding site page (accessible if published)
- `/wedding/[slug]?edit=true` - Public page with editing enabled (requires auth + ownership)

## TODO: Backend Implementation

The following features have frontend implementations but need backend support:

### Add Section
See comments in `add-section-dropdown.tsx` and `wedding-site-builder.tsx` for implementation guide.
- API endpoint: `POST /api/wedding-site/sections`
- Server action: `addWeddingSiteSection(sectionType: string, position?: number)`

### Move Section
See comments in `wedding-site-preview.tsx` for implementation guide.
- API endpoint: `PATCH /api/wedding-site/sections/[id]/position`
- Server action: `moveWeddingSiteSection(sectionId: string, direction: 'up' | 'down')`

### Delete Section
See comments in `wedding-site-preview.tsx` for implementation guide.
- API endpoint: `DELETE /api/wedding-site/sections/[id]`
- Server action: `deleteWeddingSiteSection(sectionId: string)`

### Font & Color Customization
The font and color pickers are currently local state only. To persist:
1. Add `titleFont`, `bodyFont`, `backgroundColor`, `textColor` fields to `site_structure`
2. Update the `PATCH /api/wedding-site` endpoint to handle these fields
3. Connect the UI state to the site update mutation

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Wedding Site Builder                         │
│  ┌────────────────────────────┬─────────────────────────────┐  │
│  │     Preview (iframe)        │        Sidebar              │  │
│  │  ┌──────────────────────┐  │  ┌───────────────────────┐  │  │
│  │  │  Wedding Site Page   │  │  │ [Personnaliser] [...]  │  │  │
│  │  │  ?edit=true          │  │  │                        │  │  │
│  │  │  ┌────────────────┐  │  │  │ Theme Cards           │  │  │
│  │  │  │ EditModeProvider│  │  │  │ Font Dropdowns        │  │  │
│  │  │  │  ┌──────────┐  │◄─┼──┼──┤ Color Pickers         │  │  │
│  │  │  │  │Editable  │  │  │  │  │ Form Sections         │  │  │
│  │  │  │  │Field     │──┼──┼──┼─►│                        │  │  │
│  │  │  │  └──────────┘  │  │  │  │ (FIELD_UPDATE msg)    │  │  │
│  │  │  └────────────────┘  │  │  └───────────────────────┘  │  │
│  │  └──────────────────────┘  │                              │  │
│  │  [+ Ajouter une section]   │                              │  │
│  └────────────────────────────┴─────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```
