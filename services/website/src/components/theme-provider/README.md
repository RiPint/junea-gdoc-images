# ThemeProvider

Context provider for theme management with system preference detection.

## Features

- Detects system color scheme preference
- Persists user preference to localStorage
- Listens for system preference changes when in "system" mode
- Prevents hydration mismatch with mounted state

## Usage

```tsx
// In layout
import { ThemeProvider } from '@/components/theme-provider/theme-provider';

<ThemeProvider>
  {children}
</ThemeProvider>

// In components
import { useTheme } from '@/components/theme-provider/theme-provider';

const { theme, preference, setPreference } = useTheme();
```

## API

- `theme`: Current resolved theme ('light' | 'dark')
- `preference`: User preference ('light' | 'dark' | 'system')
- `setPreference`: Function to update preference
