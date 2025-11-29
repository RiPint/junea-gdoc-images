import type { Metadata } from "next";
import type { ReactNode } from "react";
import { cookies } from 'next/headers';
import { AuthKitProvider } from '@workos-inc/authkit-nextjs/components';
import { PostHogIdentifier } from '../providers/posthog-provider';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { ThemeProvider, type ThemePreference, type Theme } from '@/components/theme-provider/theme-provider';
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'metadata' });

  return {
    title: t('title'),
    description: t('description'),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Ensure that the incoming `locale` is valid
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  // Read theme cookies
  const cookieStore = await cookies();
  const preferenceCookie = cookieStore.get('theme-preference')?.value;
  const resolvedCookie = cookieStore.get('theme-resolved')?.value;

  const themePreference: ThemePreference =
    preferenceCookie === 'light' || preferenceCookie === 'dark' || preferenceCookie === 'system'
      ? preferenceCookie
      : 'system';

  // Use resolved theme from cookie if available, otherwise use preference or default to light
  const initialTheme: Theme =
    resolvedCookie === 'light' || resolvedCookie === 'dark'
      ? resolvedCookie
      : themePreference === 'light' || themePreference === 'dark'
        ? themePreference
        : 'light';

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={initialTheme}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var resolved = document.cookie.match(/theme-resolved=([^;]+)/);
                  var preference = document.cookie.match(/theme-preference=([^;]+)/);
                  preference = preference ? preference[1] : 'system';
                  var theme = resolved ? resolved[1] : null;
                  if (!theme || (theme !== 'light' && theme !== 'dark')) {
                    if (preference === 'system') {
                      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                    } else {
                      theme = preference;
                    }
                  }
                  var doc = document.documentElement;
                  doc.classList.remove('light', 'dark');
                  doc.classList.add(theme);
                  doc.style.backgroundColor = theme === 'dark' ? 'rgb(2 6 23)' : 'rgb(248 250 252)';
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body>
        <AuthKitProvider>
          <NextIntlClientProvider messages={messages}>
            <ThemeProvider initialPreference={themePreference} initialTheme={initialTheme}>
              <PostHogIdentifier />
              {children}
            </ThemeProvider>
          </NextIntlClientProvider>
        </AuthKitProvider>
      </body>
    </html>
  );
}

