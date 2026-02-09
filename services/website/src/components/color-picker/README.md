# ColorPicker

Inline color picker with a label and native color input.

## Props

- `label: string` — Display label for the color picker
- `value: string` — Current hex color value
- `onChange: (value: string) => void` — Callback when color changes

## Usage

Shared between RSVP builder and wedding-site builder customize panels.

```tsx
import { ColorPicker } from '@/components/color-picker/color-picker';

<ColorPicker label="Couleur de fond" value="#FAF4E7" onChange={setColor} />
```
