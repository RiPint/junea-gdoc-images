'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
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

type DropdownPosition = { top: number; right: number };

export function AuthControls() {
  const t = useTranslations('auth');
  const tCommon = useTranslations('common');
  const { data: session, status } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<DropdownPosition>({ top: 0, right: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    setPosition({
      top: rect.bottom + 8,
      right: window.innerWidth - rect.right,
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        buttonRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) return;
      setIsOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', () => setIsOpen(false), true);
    window.addEventListener('resize', updatePosition);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', () => setIsOpen(false), true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [isOpen, updatePosition]);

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

  function handleToggle() {
    if (!isOpen) updatePosition();
    setIsOpen(!isOpen);
  }

  return (
    <>
      <button
        ref={buttonRef}
        onClick={handleToggle}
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

      {isOpen &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-[9999] min-w-[200px] rounded-lg border border-neutral-200 bg-white py-2 shadow-medium"
            style={{ top: position.top, right: position.right }}
          >
            <div className="border-b border-neutral-100 px-4 py-2">
              <p className="text-sm font-medium text-neutral-900">
                {session.user.name}
              </p>
              <p className="text-xs text-neutral-500">{session.user.email}</p>
            </div>
            <Link
              href="/profil"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-neutral-700 transition-colors hover:bg-cream-50"
            >
              <span className="material-symbols-outlined text-lg">person</span>
              {tCommon('profile')}
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-neutral-700 transition-colors hover:bg-cream-50"
            >
              <span className="material-symbols-outlined text-lg">logout</span>
              {t('signOut')}
            </button>
          </div>,
          document.body
        )}
    </>
  );
}
