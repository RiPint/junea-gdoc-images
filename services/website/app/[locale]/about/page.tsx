import { ViewTransition } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ViewTransitionLink } from '@/components/view-transition-link/view-transition-link';
import { LocaleSwitcher } from '@/components/locale-switcher/locale-switcher';
import { ThemeSwitcher } from '@/components/theme-switcher/theme-switcher';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('about');

  return (
    <ViewTransition>
      <main className="mx-auto flex max-w-3xl flex-col gap-12 px-6 py-20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <ViewTransition name="back-link">
            <ViewTransitionLink
              href="/"
              className="text-blue-600 hover:underline dark:text-blue-400"
            >
              &larr; {t('backHome')}
            </ViewTransitionLink>
          </ViewTransition>
          <div className="flex items-center gap-3">
            <LocaleSwitcher />
            <ThemeSwitcher />
          </div>
        </div>

        <div>
          <ViewTransition name="about-title">
            <h1 className="mb-6 text-4xl font-bold text-slate-900 dark:text-slate-100">
              {t('title')}
            </h1>
          </ViewTransition>
          <div className="space-y-4 text-lg text-slate-600 dark:text-slate-400">
            <ViewTransition name="about-paragraph-1">
              <p>{t('paragraph1')}</p>
            </ViewTransition>
            <ViewTransition name="about-paragraph-2">
              <p>{t('paragraph2')}</p>
            </ViewTransition>
            <ViewTransition name="about-paragraph-3">
              <p>{t('paragraph3')}</p>
            </ViewTransition>
          </div>
        </div>
      </main>
    </ViewTransition>
  );
}
