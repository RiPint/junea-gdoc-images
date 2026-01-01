import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { auth } from '@/lib/auth';
import { redirect } from '@/i18n/routing';
import { RegisterForm } from './_components/register-form/register-form';

type PageProps = {
  params: Promise<{ locale: string }>;
};

async function RegisterContent({ locale }: { locale: string }) {
  const session = await auth();
  if (session?.user) {
    redirect({ href: '/budget', locale });
  }

  return <RegisterForm />;
}

export default async function RegisterPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream-50 px-4">
      <Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-white" />}>
        <RegisterContent locale={locale} />
      </Suspense>
    </main>
  );
}
