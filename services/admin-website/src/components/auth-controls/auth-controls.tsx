'use client';

import { useSession, signIn, signOut } from 'next-auth/react';

export function AuthControls() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div
        className="h-10 w-24 animate-pulse rounded-lg bg-slate-700"
        aria-hidden="true"
      />
    );
  }

  if (!session) {
    return (
      <button
        onClick={() => signIn('authentik')}
        className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 transition-colors hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
      >
        Sign In
      </button>
    );
  }

  return (
    <button
      onClick={() => signOut()}
      className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 transition-colors hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
    >
      Sign Out
    </button>
  );
}

