'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { verifyEmail } from '@actions/authentik';

type VerifyEmailClientProps = {
  token?: string;
};

export function VerifyEmailClient({ token }: VerifyEmailClientProps) {
  const t = useTranslations('auth');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  if (!token) {
    return (
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-medium">
        <div className="text-center">
          <span className="material-symbols-outlined mb-4 text-5xl text-red-500">
            error
          </span>
          <h1 className="font-heading text-2xl font-bold text-neutral-900">
            {t('verificationFailed')}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-500">
            {t('errors.Invalid or expired verification link')}
          </p>
          <Link
            href="/register"
            className="mt-6 inline-block text-sm font-medium text-neutral-900 transition-colors hover:underline"
          >
            {t('tryAgain')}
          </Link>
        </div>
      </div>
    );
  }

  async function handleActivate() {
    setStatus('loading');
    const result = await verifyEmail(token!);
    if (result.success) {
      setStatus('success');
    } else {
      setStatus('error');
      setError(result.error || null);
    }
  }

  if (status === 'success') {
    return (
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-medium">
        <div className="text-center">
          <span className="material-symbols-outlined mb-4 text-5xl text-green-600">
            check_circle
          </span>
          <h1 className="font-heading text-2xl font-bold text-neutral-900">
            {t('emailVerified')}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-500">
            {t('emailVerifiedMessage')}
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block rounded-lg bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            {t('signIn')}
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-medium">
        <div className="text-center">
          <span className="material-symbols-outlined mb-4 text-5xl text-red-500">
            error
          </span>
          <h1 className="font-heading text-2xl font-bold text-neutral-900">
            {t('verificationFailed')}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-500">
            {t(`errors.${error}`) || error}
          </p>
          <Link
            href="/register"
            className="mt-6 inline-block text-sm font-medium text-neutral-900 transition-colors hover:underline"
          >
            {t('tryAgain')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-medium">
      <div className="text-center">
        <span className="material-symbols-outlined mb-4 text-5xl text-neutral-900">
          mark_email_read
        </span>
        <h1 className="font-heading text-2xl font-bold text-neutral-900">
          {t('confirmYourEmail')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-500">
          {t('confirmYourEmailMessage')}
        </p>
        <button
          type="button"
          onClick={handleActivate}
          disabled={status === 'loading'}
          className="mt-6 inline-block rounded-lg bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status === 'loading' ? t('loading') : t('activateAccount')}
        </button>
      </div>
    </div>
  );
}
