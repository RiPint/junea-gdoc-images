import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { auth } from '@/lib/auth';
import { redirect } from '@/i18n/routing';
import { ResetPasswordForm } from './_components/reset-password-form/reset-password-form';

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
};

async function ResetPasswordContent({
  locale,
  searchParams
}: {
  locale: string;
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const session = await auth();

  if (session?.user) {
    redirect({ href: '/budget', locale });
  }

  if (!token) {
    redirect({ href: '/forgot-password', locale });
    return null;
  }

  return <ResetPasswordForm token={token} />;
}

export default async function ResetPasswordPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream-50 px-4">
      <Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-white" />}>
        <ResetPasswordContent locale={locale} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
