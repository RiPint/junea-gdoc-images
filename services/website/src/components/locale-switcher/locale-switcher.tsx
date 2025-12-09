'use client';

import { startTransition, ViewTransition } from 'react';
import { useRouter, usePathname } from '@/i18n/routing';
import { localeNames, type Locale } from '@/i18n/config';
import { useLocale } from 'next-intl';

export function LocaleSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const currentLocale = useLocale() as Locale;

  function handleLocaleChange(newLocale: Locale) {
    // Use startTransition to enable View Transitions
    startTransition(() => {
      router.replace(pathname, { locale: newLocale });
    });
  }

  return (
    <ViewTransition name="locale-switcher">
      <div
        className="flex items-center gap-1 rounded-lg bg-slate-200 p-1 dark:bg-slate-800"
        data-testid="locale-switcher"
      >
        {Object.entries(localeNames).map(([locale, name]) => {
          const isActive = currentLocale === locale;
          return (
            <button
              key={locale}
              onClick={() => handleLocaleChange(locale as Locale)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
              title={`Switch to ${name}`}
              data-testid={`locale-button-${locale}`}
            >
              {name}
            </button>
          );
        })}
      </div>
    </ViewTransition>
  );
}

