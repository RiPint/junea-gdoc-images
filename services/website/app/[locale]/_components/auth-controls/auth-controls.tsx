'use client';

import { useSession, signOut } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';

export function AuthControls() {
  const t = useTranslations('auth');
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div
        className="h-10 w-24 animate-pulse rounded-lg bg-cream-100"
        aria-hidden="true"
      />
    );
  }

  if (!session?.user) {
    return (
      <Link
        href="/login"
        className="inline-flex items-center justify-center rounded-lg border border-neutral-400 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-cream-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2"
      >
        {t('signIn')}
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-neutral-600">
        {session.user.name || session.user.email}
      </span>
      <button
        onClick={() => signOut()}
        className="rounded-lg border border-neutral-400 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-cream-100"
      >
        {t('signOut')}
      </button>
    </div>
  );
}
