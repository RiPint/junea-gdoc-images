import { setRequestLocale } from 'next-intl/server';
import { auth } from '@/lib/auth';
import { redirect } from '@/i18n/routing';
import { ResetPasswordForm } from './_components/reset-password-form/reset-password-form';

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
};

export default async function ResetPasswordPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { token } = await searchParams;
  setRequestLocale(locale);

  // Redirect if already logged in
  const session = await auth();
  if (session?.user) {
    redirect({ href: '/dashboard', locale });
  }

  // Redirect if no token provided
  if (!token) {
    redirect({ href: '/forgot-password', locale });
    return null; // TypeScript: unreachable but needed for type narrowing
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream-50 px-4">
      <ResetPasswordForm token={token} />
    </main>
  );
}
