import Image from 'next/image';
import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { auth } from '@/lib/auth';
import { redirect } from '@/i18n/routing';
import { RegisterForm } from './_components/register-form/register-form';
import { RegisterPanel } from './_components/register-panel';

type PageProps = {
  params: Promise<{ locale: string }>;
};

async function RegisterContent({ locale }: { locale: string }) {
  const session = await auth();
  if (session?.user) {
    redirect({ href: '/', locale });
  }

  return <RegisterForm />;
}

export default async function RegisterPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="flex min-h-screen bg-cream-100">
      {/* Left column - Form */}
      <div className="flex w-full flex-col px-8 py-6 lg:w-1/2 lg:px-28 lg:py-10">
        <Image
          src="/logos/logo_black.svg"
          alt="Junea"
          width={128}
          height={32}
          className="mb-auto h-8 w-auto self-start"
          priority
        />

        <div className="mx-auto w-full max-w-[460px] py-12">
          <Suspense
            fallback={<div className="h-96 w-full animate-pulse rounded-2xl bg-cream-50" />}
          >
            <RegisterContent locale={locale} />
          </Suspense>
        </div>

        <div className="mt-auto" />
      </div>

      {/* Right column - Decorative panel */}
      <div className="hidden w-1/2 p-2.5 lg:block">
        <RegisterPanel />
      </div>
    </main>
  );
}
