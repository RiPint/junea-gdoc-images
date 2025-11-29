'use client';

import { useAuth } from '@workos-inc/authkit-nextjs/components';
import { useTranslations } from 'next-intl';
import { Link, routing } from '@/i18n/routing';
import { signOut } from '../../../actions/auth';

export function AuthControls() {
  const t = useTranslations('auth');
  const { user, loading } = useAuth({ ensureSignedIn: false });

  if (loading) {
    return (
      <div
        className="h-10 w-24 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700"
        aria-hidden="true"
      />
    );
  }

  if (!user) {
    return (
      <Link
        href="/api/login"
        locale={routing.defaultLocale}
        className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus-visible:ring-slate-500"
      >
        {t('signIn')}
      </Link>
    );
  }

  return (
    <form action={signOut}>
      <button
        type="submit"
        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
      >
        {t('signOut')}
      </button>
    </form>
  );
}

