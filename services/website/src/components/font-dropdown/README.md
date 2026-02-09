# FontDropdown

Styled select dropdown for font selection with a chevron icon.

## Props

- `value: string` — Current font value
- `onChange: (value: string) => void` — Callback when font changes
- `fonts: string[]` — Available font options

## Usage

Shared between RSVP builder and wedding-site builder customize panels.

```tsx
import { FontDropdown } from '@/components/font-dropdown/font-dropdown';

<FontDropdown value="Instrument Serif" onChange={setFont} fonts={['Instrument Serif', 'Source Serif Pro']} />
```
