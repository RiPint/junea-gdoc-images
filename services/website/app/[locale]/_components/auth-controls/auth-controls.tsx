'use client';

import { useState, useRef, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import Image from 'next/image';

function getInitials(name?: string | null, email?: string | null): string {
  if (name) {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }
  if (email) {
    return email.slice(0, 2).toUpperCase();
  }
  return '??';
}

export function AuthControls() {
  const t = useTranslations('auth');
  const { data: session, status } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (status === 'loading') {
    return (
      <div
        className="h-10 w-10 animate-pulse rounded-full bg-cream-100"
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

  const initials = getInitials(session.user.name, session.user.email);

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-neutral-300 bg-cream-100 transition-colors hover:border-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2"
        title={session.user.name || session.user.email || t('account')}
      >
        {session.user.image ? (
          <Image
            src={session.user.image}
            alt={session.user.name || 'Profile'}
            width={40}
            height={40}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-sm font-medium text-neutral-600">
            {initials}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-12 z-50 min-w-[200px] rounded-lg border border-neutral-200 bg-white py-2 shadow-medium">
          <div className="border-b border-neutral-100 px-4 py-2">
            <p className="text-sm font-medium text-neutral-900">
              {session.user.name}
            </p>
            <p className="text-xs text-neutral-500">{session.user.email}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-neutral-700 transition-colors hover:bg-cream-50"
          >
            <span className="material-symbols-outlined text-lg">logout</span>
            {t('signOut')}
          </button>
        </div>
      )}
    </div>
  );
}
