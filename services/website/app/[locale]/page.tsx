import { Suspense } from "react";
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { LocaleSwitcher } from '@/components/locale-switcher/locale-switcher';
import { AuthControls } from './_components/auth-controls/auth-controls';

async function WelcomeMessage() {
  const t = await getTranslations('common');
  
  console.log('WelcomeMessage - welcome text:', t('welcome'));
  
  return (
    <div className="space-y-4 text-center">
      <h1 className="text-4xl font-bold text-slate-900">
        {t('welcome')}
      </h1>
      <p className="text-lg text-slate-600">
        {t('loading')}
      </p>
    </div>
  );
}

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  
  // Enable static rendering
  setRequestLocale(locale);
  
  // Debug logging
  console.log('HomePage locale:', locale);

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-12 px-6 py-20">
      <div className="space-y-4 rounded-lg bg-white p-6 shadow">
        <p className="text-sm text-slate-600">
          Debug: Current locale = <strong data-testid="current-locale">{locale}</strong>
        </p>
      </div>
      <div className="flex items-center justify-between">
        <LocaleSwitcher />
        <Suspense fallback={<div className="h-10 w-24 animate-pulse rounded-lg bg-slate-100" />}>
          <AuthControls />
        </Suspense>
      </div>
      <Suspense fallback={<div className="h-8 w-48 animate-pulse rounded-lg bg-slate-100" />}>
        <WelcomeMessage />
      </Suspense>
    </main>
  );
}

