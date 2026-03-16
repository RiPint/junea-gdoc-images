'use client';

import { type ReactNode } from 'react';
import {
  ThemeProvider as BaseThemeProvider,
  useTheme,
} from '@junea/ui';

export { useTheme };

type ThemeProviderProps = {
  children: ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  return (
    <BaseThemeProvider storage="localStorage">
      {children}
    </BaseThemeProvider>
  );
}
