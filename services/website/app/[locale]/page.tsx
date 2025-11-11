import { Suspense } from "react";
import { withAuth } from "@workos-inc/authkit-nextjs";
import { signOut } from "../actions/auth";
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { LocaleSwitcher } from '@/components/locale-switcher/locale-switcher';

async function SignOutButton() {
  // If the user isn't signed in, they will be automatically redirected to AuthKit
  await withAuth({ ensureSignedIn: true });
  const t = await getTranslations('auth');

  return (
    <form action={signOut}>
      <button
        type="submit"
        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
      >
        {t('signOut')}
      </button>
    </form>
  );
}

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
          Debug: Current locale = <strong>{locale}</strong>
        </p>
      </div>
      <div className="flex items-center justify-between">
        <LocaleSwitcher />
        <Suspense fallback={<div className="h-10 w-20 animate-pulse rounded-lg bg-slate-100" />}>
          <SignOutButton />
        </Suspense>
      </div>
      <Suspense fallback={<div className="h-8 w-48 animate-pulse rounded-lg bg-slate-100" />}>
        <WelcomeMessage />
      </Suspense>
    </main>
  );
}

