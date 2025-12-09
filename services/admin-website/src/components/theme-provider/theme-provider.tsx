'use client';

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  useCallback,
  type ReactNode,
} from 'react';

type Theme = 'light' | 'dark';
type ThemePreference = Theme | 'system';

type ThemeContextType = {
  theme: Theme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

const STORAGE_KEY = 'theme-preference';

function getSystemTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
}

// Store for theme preference
let listeners: Array<() => void> = [];
let currentPreference: ThemePreference = 'system';

function getSnapshot(): ThemePreference {
  return currentPreference;
}

function getServerSnapshot(): ThemePreference {
  return 'system';
}

function subscribe(listener: () => void) {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

function setStoredPreference(preference: ThemePreference) {
  currentPreference = preference;
  localStorage.setItem(STORAGE_KEY, preference);
  listeners.forEach((listener) => listener());
}

// Initialize from localStorage on first load
function initializePreference() {
  if (typeof window === 'undefined') return;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark' || stored === 'system') {
    currentPreference = stored;
  }
}

type ThemeProviderProps = {
  children: ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  const preference = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const theme: Theme = preference === 'system' ? getSystemTheme() : preference;

  // Initialize preference from localStorage on mount
  useEffect(() => {
    initializePreference();
    // Trigger re-render after initialization
    listeners.forEach((listener) => listener());
  }, []);

  // Apply theme class to document
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Listen for system preference changes
  useEffect(() => {
    if (preference !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    function handleChange() {
      applyTheme(getSystemTheme());
      // Trigger re-render to update theme value
      listeners.forEach((listener) => listener());
    }

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [preference]);

  const setPreference = useCallback((newPreference: ThemePreference) => {
    setStoredPreference(newPreference);
    const resolvedTheme = newPreference === 'system' ? getSystemTheme() : newPreference;
    applyTheme(resolvedTheme);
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
