# ThemeSwitcher

A segmented button component for switching between light, dark, and system themes.

## Features

- Three options: Light, Dark, System
- Icons for each option with labels on larger screens
- Responsive: icons only on mobile, icons + labels on desktop
- Visual feedback for active selection

## Usage

```tsx
import { ThemeSwitcher } from '@/components/theme-switcher/theme-switcher';

<ThemeSwitcher />
```

## Dependencies

Requires `ThemeProvider` to be present in the component tree.
