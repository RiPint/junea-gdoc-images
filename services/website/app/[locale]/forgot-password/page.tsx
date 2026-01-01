import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { auth } from '@/lib/auth';
import { redirect } from '@/i18n/routing';
import { ForgotPasswordForm } from './_components/forgot-password-form/forgot-password-form';

type PageProps = {
  params: Promise<{ locale: string }>;
};

async function ForgotPasswordContent({ locale }: { locale: string }) {
  const session = await auth();
  if (session?.user) {
    redirect({ href: '/budget', locale });
  }

  return <ForgotPasswordForm />;
}

export default async function ForgotPasswordPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream-50 px-4">
      <Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-white" />}>
        <ForgotPasswordContent locale={locale} />
      </Suspense>
    </main>
  );
}
