import { Suspense, ViewTransition } from "react";
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ViewTransitionLink } from '@/components/view-transition-link/view-transition-link';
import { LocaleSwitcher } from '@/components/locale-switcher/locale-switcher';
import { ThemeSwitcher } from '@/components/theme-switcher/theme-switcher';
import { AuthControls } from './_components/auth-controls/auth-controls';

async function WelcomeMessage() {
  const t = await getTranslations('common');

  return (
    <div className="space-y-4 text-center">
      <ViewTransition name="welcome-title">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">
          {t('welcome')}
        </h1>
      </ViewTransition>
      <ViewTransition name="welcome-subtitle">
        <p className="text-lg text-slate-600 dark:text-slate-400">
          {t('loading')}
        </p>
      </ViewTransition>
    </div>
  );
}

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;

  setRequestLocale(locale);

  return (
    <ViewTransition>
      <main className="mx-auto flex max-w-3xl flex-col gap-12 px-6 py-20">
        <div className="space-y-4 rounded-lg bg-white p-6 shadow dark:bg-slate-800 dark:shadow-slate-900/50">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Debug: Current locale = <strong className="text-slate-900 dark:text-slate-100" data-testid="current-locale">{locale}</strong>
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <LocaleSwitcher />
            <ThemeSwitcher />
          </div>
          <Suspense fallback={<div className="h-10 w-24 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />}>
            <AuthControls />
          </Suspense>
        </div>
        <Suspense fallback={<div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />}>
          <WelcomeMessage />
        </Suspense>

        <ViewTransition name="cta-button">
          <ViewTransitionLink
            href="/about"
            className="inline-block rounded-lg bg-blue-600 px-6 py-3 text-center font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            Go to About page &rarr;
          </ViewTransitionLink>
        </ViewTransition>
      </main>
    </ViewTransition>
  );
}

