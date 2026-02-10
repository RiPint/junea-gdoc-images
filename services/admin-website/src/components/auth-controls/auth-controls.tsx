'use client';

import { useSession, signIn, signOut } from 'next-auth/react';

export function AuthControls() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div
        className="h-10 w-full animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700"
        aria-hidden="true"
      />
    );
  }

  if (!session) {
    return (
      <button
        onClick={() => signIn('authentik', { callbackUrl: '/dashboard' })}
        className="inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
      >
        Se connecter
      </button>
    );
  }

  return (
    <button
      onClick={() => signOut({ callbackUrl: '/login' })}
      className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      Se déconnecter
    </button>
  );
}
