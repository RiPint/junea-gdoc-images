'use client';

import { ViewTransition } from 'react';
import { useTheme, type ThemePreference } from './theme-provider';

const icons = {
  light: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  ),
  dark: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  ),
  system: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <rect width="20" height="14" x="2" y="3" rx="2" />
      <line x1="8" x2="16" y1="21" y2="21" />
      <line x1="12" x2="12" y1="17" y2="21" />
    </svg>
  ),
};

const labels: Record<ThemePreference, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

type ThemeSwitcherProps = {
  viewTransition?: boolean;
};

export function ThemeSwitcher({ viewTransition = false }: ThemeSwitcherProps) {
  const { preference, setPreference } = useTheme();

  const options: ThemePreference[] = ['light', 'dark', 'system'];

  const content = (
    <div className="flex items-center gap-1 rounded-lg bg-slate-200 p-1 dark:bg-slate-800">
      {options.map((option) => {
        const isActive = preference === option;
        return (
          <button
            key={option}
            type="button"
            title={`Switch to ${labels[option]} theme`}
            onClick={() => setPreference(option)}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            {icons[option]}
            <span className="sr-only sm:not-sr-only">{labels[option]}</span>
          </button>
        );
      })}
    </div>
  );

  if (viewTransition) {
    return <ViewTransition name="theme-switcher">{content}</ViewTransition>;
  }

  return content;
}
