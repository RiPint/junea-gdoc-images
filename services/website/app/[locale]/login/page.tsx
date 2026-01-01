import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { auth } from '@/lib/auth';
import { redirect } from '@/i18n/routing';
import { LoginForm } from './_components/login-form/login-form';

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ callbackUrl?: string; error?: string; registered?: string }>;
};

async function LoginContent({
  locale,
  searchParams
}: {
  locale: string;
  searchParams: Promise<{ callbackUrl?: string; error?: string; registered?: string }>;
}) {
  const { callbackUrl, error, registered } = await searchParams;
  const session = await auth();

  if (session?.user) {
    redirect({ href: callbackUrl || '/budget', locale });
  }

  return (
    <LoginForm
      callbackUrl={callbackUrl}
      error={registered ? undefined : error}
    />
  );
}

export default async function LoginPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream-50 px-4">
      <Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-white" />}>
        <LoginContent locale={locale} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
