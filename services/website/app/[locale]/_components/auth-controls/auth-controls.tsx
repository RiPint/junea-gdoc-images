'use client';

import { useAuth } from '@workos-inc/authkit-nextjs/components';
import { useTranslations } from 'next-intl';
import { signOut } from '../../../actions/auth';

export function AuthControls() {
  const t = useTranslations('auth');
  const { user, loading } = useAuth({ ensureSignedIn: false });

  if (loading) {
    return (
      <div
        className="h-10 w-24 animate-pulse rounded-lg bg-slate-100"
        aria-hidden="true"
      />
    );
  }

  if (!user) {
    return (
      <div
        className="rounded-lg border border-dashed border-slate-300 px-4 py-2 text-sm font-medium text-slate-500"
        aria-live="polite"
      >
        {t('signIn')}
      </div>
    );
  }

  return (
    <form action={signOut}>
      <button
        type="submit"
        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
      >
        {t('signOut')}
      </button>
    </form>
  );
}

