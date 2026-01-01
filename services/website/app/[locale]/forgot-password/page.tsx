import { setRequestLocale } from 'next-intl/server';
import { auth } from '@/lib/auth';
import { redirect } from '@/i18n/routing';
import { ForgotPasswordForm } from './_components/forgot-password-form/forgot-password-form';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function ForgotPasswordPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Redirect if already logged in
  const session = await auth();
  if (session?.user) {
    redirect({ href: '/dashboard', locale });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream-50 px-4">
      <ForgotPasswordForm />
    </main>
  );
}
