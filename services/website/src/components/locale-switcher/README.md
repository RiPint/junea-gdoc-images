# LocaleSwitcher

Client-side component for switching between French and English locales.

## Usage

```tsx
import { LocaleSwitcher } from '@/components/locale-switcher/locale-switcher';

<LocaleSwitcher />
```

## Implementation

- Uses `useRouter` and `usePathname` from `@/i18n/routing` for type-safe navigation
- Displays buttons for each locale defined in `@/i18n/config`
- Preserves current pathname when switching locales
- Highlights the active locale with distinct styling

## Notes

- Must be used in a client component ('use client')
- Automatically updates when locale changes
- Styled with Tailwind CSS for consistency

