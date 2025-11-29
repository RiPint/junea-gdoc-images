'use client';

import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

export type Theme = 'light' | 'dark';
export type ThemePreference = Theme | 'system';

type ThemeContextType = {
  theme: Theme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

const PREFERENCE_COOKIE = 'theme-preference';
const RESOLVED_COOKIE = 'theme-resolved';
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60; // 1 year in seconds

// External store for theme preference
let preferenceListeners: Array<() => void> = [];
let cachedPreference: ThemePreference | null = null;

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? match[2] : null;
}

function getPreferenceSnapshot(): ThemePreference {
  if (cachedPreference === null) {
    const cookie = getCookie(PREFERENCE_COOKIE);
    cachedPreference = cookie === 'light' || cookie === 'dark' || cookie === 'system'
      ? cookie
      : 'system';
  }
  return cachedPreference;
}

function subscribeToPreference(callback: () => void) {
  preferenceListeners.push(callback);
  return () => {
    preferenceListeners = preferenceListeners.filter(l => l !== callback);
  };
}

function setPreferenceValue(newPreference: ThemePreference) {
  cachedPreference = newPreference;
  document.cookie = `${PREFERENCE_COOKIE}=${newPreference};path=/;max-age=${COOKIE_MAX_AGE};SameSite=Lax`;
  preferenceListeners.forEach(l => l());
}

function getSystemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function subscribeToSystemTheme(callback: () => void) {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', callback);
  return () => mediaQuery.removeEventListener('change', callback);
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
  root.style.backgroundColor = theme === 'dark' ? 'rgb(2 6 23)' : 'rgb(248 250 252)';
}

function setCookie(name: string, value: string, maxAge: number) {
  document.cookie = `${name}=${value};path=/;max-age=${maxAge};SameSite=Lax`;
}

type ThemeProviderProps = {
  children: ReactNode;
  initialPreference?: ThemePreference;
  initialTheme?: Theme;
};

export function ThemeProvider({ children, initialPreference = 'system', initialTheme = 'light' }: ThemeProviderProps) {
  // Subscribe to preference using useSyncExternalStore - reads from cookie on client
  const preference = useSyncExternalStore(
    subscribeToPreference,
    getPreferenceSnapshot,
    () => initialPreference // Server snapshot
  );

  // Subscribe to system theme using useSyncExternalStore
  const systemTheme = useSyncExternalStore(
    subscribeToSystemTheme,
    getSystemTheme,
    () => initialTheme // Server snapshot
  );

  // Compute resolved theme from preference and system theme
  const theme: Theme = preference === 'system' ? systemTheme : preference;

  // Apply theme class to document and save cookie when theme changes
  useEffect(() => {
    applyTheme(theme);
    setCookie(RESOLVED_COOKIE, theme, COOKIE_MAX_AGE);
  }, [theme]);

  const setPreference = useCallback((newPreference: ThemePreference) => {
    setPreferenceValue(newPreference);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, preference, setPreference }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
