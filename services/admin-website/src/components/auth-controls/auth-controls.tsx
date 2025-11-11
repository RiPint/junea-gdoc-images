'use client';

import { useAuth } from '@workos-inc/authkit-nextjs/components';
import Link from 'next/link';
import { signOut } from '../../../app/actions/auth';

export function AuthControls() {
  const { user, loading } = useAuth({ ensureSignedIn: false });

  if (loading) {
    return (
      <div
        className="h-10 w-24 animate-pulse rounded-lg bg-slate-700"
        aria-hidden="true"
      />
    );
  }

  if (!user) {
    return (
      <Link
        href="/api/login"
        className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 transition-colors hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
      >
        Sign In
      </Link>
    );
  }

  return (
    <form action={signOut}>
      <button
        type="submit"
        className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 transition-colors hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
      >
        Sign Out
      </button>
    </form>
  );
}

