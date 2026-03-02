# RSVP Page Components

## Overview

Components for the RSVP form builder page. Allows users to customize their wedding RSVP form with different themes, add custom questions, and share it with guests. Form configurations are persisted to the database.

## Form Persistence

RSVP form configurations are automatically saved to the database.

### Data Flow

1. **Load**: On mount, `RsvpBuilder` calls `getRsvpFormConfig()` server action
2. **Save**: Changes are auto-saved with 1-second debounce via `saveRsvpFormConfig()`
3. **Storage**: Questions are stored as JSONB in `rsvp_form_configs` table

### Database Schema

```sql
CREATE TABLE rsvp_form_configs (
  id SERIAL PRIMARY KEY,
  wedding_id INTEGER UNIQUE NOT NULL,
  theme VARCHAR(50) DEFAULT 'elegant',
  cover_image TEXT,
  title VARCHAR(255) NOT NULL,
  subtitle VARCHAR(255) NOT NULL,
  questions JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);
```

### Server Actions

- `getRsvpFormConfig()` - Fetch saved config or null
- `saveRsvpFormConfig(input)` - Create or update config (upsert)

## Default Questions

Two questions are marked as `isDefault: true` and cannot be deleted:

1. **"Vos coordonnees"** - Contact information (4 text fields)
2. **"Venez-vous ?"** - Attendance with single choice options

Default questions show a lock icon and cannot be edited or deleted.

## Field Types

| Type | Description | Options |
|------|-------------|---------|
| `text` | Text input | - |
| `number` | Numeric input | - |
| `yes_no` | Yes/No toggle | - |
| `date` | Date picker | - |
| `single_choice` | Radio buttons | `options: string[]` |

## Components

### `rsvp-types.ts`

Type definitions and default question factory.

```typescript
type FieldType = 'text' | 'number' | 'yes_no' | 'date' | 'single_choice';

type FormField = {
  id: string;
  type: FieldType;
  placeholder: string;
  required: boolean;
  options?: string[];  // For single_choice
};

type Question = {
  id: string;
  title: string;
  fields: FormField[];
  isDefault?: boolean;  // True = locked, cannot delete
};
```

### `rsvp-builder.tsx`

Main container component. Manages:
- Active tab state (customize/preview)
- Panel visibility toggle
- Form configuration state
- **Load saved config on mount**
- **Auto-save with 1-second debounce**
- Loading and saving indicators

### `rsvp-form-preview.tsx`

Live preview of the RSVP form with:
- Form title and subtitle
- **Drag-and-drop question reordering** via handle icon
- **Drag-and-drop field reordering** within each question
- **Lock icon on default questions**
- **Edit/delete buttons on custom questions (hover)**
- **Single choice field rendering as radio buttons**
- Add question button

Uses `@dnd-kit/core` and `@dnd-kit/sortable` for drag-and-drop functionality with nested contexts (questions and fields).

### `add-question-modal.tsx`

Modal for adding or editing questions:
- Title input
- Multiple fields with type, placeholder, required toggle
- **Single choice type with options editor**
- **Edit mode when passed `editQuestion` prop**

### `rsvp-customize-panel.tsx`

Right-side customization panel with:
- Theme selector dropdown
- Cover image upload area

### `rsvp-share-view.tsx`

Share and preview view with:
- Share link input with copy button
- QR code with download option
- Social sharing buttons

### `rsvp-themes.ts`

Theme configuration system with 4 themes:
- Elegant (default)
- Dolce Vita
- Romantique
- Boheme

## View Modes

1. **Personnaliser (Customize)**: Form builder with live preview and customization panel
2. **Apercu (Preview)**: Share view with link, QR code, and social sharing

## Adding New Field Types

1. Add type to `FieldType` union in `rsvp-types.ts`
2. Add label in `FIELD_TYPE_LABELS` in `add-question-modal.tsx`
3. Add rendering logic in `SortableField` in `rsvp-form-preview.tsx`
4. Update `RsvpFieldConfig` type in `shared/database/src/schemas/rsvp-form-configs.ts`

## Adding New Themes

1. Add theme definition in `rsvp-themes.ts`
2. Add translation key under `rsvp.builder.panel.themes`
3. Add option in `rsvp-customize-panel.tsx` theme selector
