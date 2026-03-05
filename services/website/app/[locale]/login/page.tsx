import Image from 'next/image';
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
    redirect({ href: callbackUrl || '/', locale });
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
    <main className="flex min-h-screen flex-col bg-cream-100 px-8 py-6 lg:px-28 lg:py-10">
      <Image
        src="/logos/logo_black.svg"
        alt="Junea"
        width={128}
        height={32}
        className="h-8 w-auto self-start"
        priority
      />

      <div className="mx-auto flex w-full max-w-[460px] flex-1 items-center py-12">
        <div className="w-full">
          <Suspense
            fallback={<div className="h-96 w-full animate-pulse rounded-2xl bg-cream-50" />}
          >
            <LoginContent locale={locale} searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
