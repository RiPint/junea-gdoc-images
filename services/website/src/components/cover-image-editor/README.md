# CoverImageEditor

Cover image upload with height and position controls for builder panels.

## Props

- `coverImage: string | null` — Current image (data URL or URL)
- `height: number` — Image height in px (80–400)
- `position: string` — Vertical alignment (`top`, `center`, `bottom`)
- `onImageChange: (image: string | null) => void` — Called on upload or remove
- `onHeightChange: (height: number) => void` — Called when slider changes
- `onPositionChange: (position: string) => void` — Called when position button clicked
- `labels: CoverImageEditorLabels` — i18n strings for title, placeholder, help text, etc.

## Usage

Shared across RSVP, Cagnotte (Liste de mariage), and Wedding Site builder customize panels.

```tsx
import { CoverImageEditor } from '@/components/cover-image-editor/cover-image-editor';

<CoverImageEditor
  coverImage={config.coverImage}
  height={config.coverImageHeight}
  position={config.coverImagePosition}
  onImageChange={(img) => onConfigChange({ ...config, coverImage: img })}
  onHeightChange={(h) => onConfigChange({ ...config, coverImageHeight: h })}
  onPositionChange={(p) => onConfigChange({ ...config, coverImagePosition: p })}
  labels={{
    title: t('cover'),
    placeholder: t('cover_placeholder'),
    help: t('cover_help'),
  }}
/>
```
