import { setRequestLocale } from 'next-intl/server';
import { auth } from '@/lib/auth';
import { redirect } from '@/i18n/routing';
import { LoginForm } from './_components/login-form/login-form';

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ callbackUrl?: string; error?: string; registered?: string }>;
};

export default async function LoginPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { callbackUrl, error, registered } = await searchParams;
  setRequestLocale(locale);

  // Redirect if already logged in
  const session = await auth();
  if (session?.user) {
    redirect({ href: callbackUrl || '/dashboard', locale });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream-50 px-4">
      <LoginForm
        callbackUrl={callbackUrl}
        error={registered ? undefined : error}
      />
    </main>
  );
}
