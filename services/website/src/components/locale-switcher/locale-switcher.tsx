'use client';

import { useRouter, usePathname } from '@/i18n/routing';
import { localeNames, type Locale } from '@/i18n/config';
import { useLocale } from 'next-intl';

export function LocaleSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const currentLocale = useLocale() as Locale;

  function handleLocaleChange(newLocale: Locale) {
    console.log('Switching locale:', { from: currentLocale, to: newLocale, pathname });
    router.replace(pathname, { locale: newLocale });
  }

  return (
    <div className="flex items-center gap-2" data-testid="locale-switcher">
      {Object.entries(localeNames).map(([locale, name]) => (
        <button
          key={locale}
          onClick={() => handleLocaleChange(locale as Locale)}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
            currentLocale === locale
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
          title={`Switch to ${name}`}
          data-testid={`locale-button-${locale}`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

