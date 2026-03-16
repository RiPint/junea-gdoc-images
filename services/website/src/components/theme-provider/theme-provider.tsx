'use client';

import { type ReactNode } from 'react';
import {
  ThemeProvider as BaseThemeProvider,
  useTheme,
  type Theme,
  type ThemePreference,
} from '@junea/ui';

export type { Theme, ThemePreference };
export { useTheme };

const backgroundColor = {
  light: 'rgb(248 250 252)',
  dark: 'rgb(2 6 23)',
};

type ThemeProviderProps = {
  children: ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  return (
    <BaseThemeProvider storage="cookies" backgroundColor={backgroundColor}>
      {children}
    </BaseThemeProvider>
  );
}
