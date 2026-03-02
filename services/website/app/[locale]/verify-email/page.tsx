import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { VerifyEmailClient } from './_components/verify-email-client';

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
};

async function VerifyEmailContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return <VerifyEmailClient token={token} />;
}

export default async function VerifyEmailPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream-50 px-4">
      <Suspense fallback={<div className="h-64 w-full max-w-md animate-pulse rounded-2xl bg-white" />}>
        <VerifyEmailContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
