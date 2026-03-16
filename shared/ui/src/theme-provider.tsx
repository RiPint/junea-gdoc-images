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

const COOKIE_KEY = 'theme-preference';
const COOKIE_RESOLVED = 'theme-resolved';
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60; // 1 year
const STORAGE_KEY = 'theme-preference';

// --- Storage adapters ---

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? match[2] : null;
}

function setCookie(name: string, value: string, maxAge: number) {
  document.cookie = `${name}=${value};path=/;max-age=${maxAge};SameSite=Lax`;
}

function readCookiePreference(): ThemePreference {
  const cookie = getCookie(COOKIE_KEY);
  return cookie === 'light' || cookie === 'dark' || cookie === 'system'
    ? cookie
    : 'system';
}

function writeCookiePreference(preference: ThemePreference) {
  setCookie(COOKIE_KEY, preference, COOKIE_MAX_AGE);
}

function readLocalStoragePreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === 'light' || stored === 'dark' || stored === 'system'
    ? stored
    : 'system';
}

function writeLocalStoragePreference(preference: ThemePreference) {
  localStorage.setItem(STORAGE_KEY, preference);
}

// --- External store for preference ---

let preferenceListeners: Array<() => void> = [];
let cachedPreference: ThemePreference | null = null;
let activeStorage: 'cookies' | 'localStorage' = 'cookies';

function readPreference(): ThemePreference {
  return activeStorage === 'cookies'
    ? readCookiePreference()
    : readLocalStoragePreference();
}

function writePreference(preference: ThemePreference) {
  if (activeStorage === 'cookies') {
    writeCookiePreference(preference);
  } else {
    writeLocalStoragePreference(preference);
  }
}

function getPreferenceSnapshot(): ThemePreference {
  if (cachedPreference === null) {
    cachedPreference = readPreference();
  }
  return cachedPreference;
}

function subscribeToPreference(callback: () => void) {
  preferenceListeners.push(callback);
  return () => {
    preferenceListeners = preferenceListeners.filter((l) => l !== callback);
  };
}

function setPreferenceValue(newPreference: ThemePreference) {
  cachedPreference = newPreference;
  writePreference(newPreference);
  preferenceListeners.forEach((l) => l());
}

// --- System theme external store ---

function getSystemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function subscribeToSystemTheme(callback: () => void) {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', callback);
  return () => mediaQuery.removeEventListener('change', callback);
}

// --- Apply theme ---

type BackgroundColors = { light: string; dark: string };

function applyTheme(theme: Theme, backgroundColor?: BackgroundColors) {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
  if (backgroundColor) {
    root.style.backgroundColor =
      theme === 'dark' ? backgroundColor.dark : backgroundColor.light;
  }
}

// --- Provider ---

type ThemeProviderProps = {
  children: ReactNode;
  storage: 'cookies' | 'localStorage';
  backgroundColor?: BackgroundColors;
};

export function ThemeProvider({
  children,
  storage,
  backgroundColor,
}: ThemeProviderProps) {
  // Set active storage strategy (runs before store reads)
  activeStorage = storage;

  const preference = useSyncExternalStore(
    subscribeToPreference,
    getPreferenceSnapshot,
    () => 'system' as ThemePreference,
  );

  const systemTheme = useSyncExternalStore(
    subscribeToSystemTheme,
    getSystemTheme,
    () => 'light' as Theme,
  );

  const theme: Theme = preference === 'system' ? systemTheme : preference;

  // Apply theme class + optional background color
  useEffect(() => {
    applyTheme(theme, backgroundColor);
    if (storage === 'cookies') {
      setCookie(COOKIE_RESOLVED, theme, COOKIE_MAX_AGE);
    }
  }, [theme, backgroundColor, storage]);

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
