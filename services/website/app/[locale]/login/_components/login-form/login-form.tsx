'use client';

import { useActionState, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { login, resendVerificationEmail, type AuthActionResult } from '@actions/authentik';

type LoginFormProps = {
  callbackUrl?: string;
  error?: string;
};

export function LoginForm({ callbackUrl, error }: LoginFormProps) {
  const t = useTranslations('auth');
  const [state, formAction, isPending] = useActionState<AuthActionResult | null, FormData>(
    login,
    null
  );
  const [email, setEmail] = useState('');
  const [resendState, setResendState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const handleResend = useCallback(async () => {
    if (!email || resendState === 'sending') return;
    setResendState('sending');
    const result = await resendVerificationEmail(email);
    setResendState(result.success ? 'sent' : 'error');
  }, [email, resendState]);

  const displayError = error || state?.error;
  const isNotVerified = displayError === 'account_not_verified';

  // Show "verify your email" screen
  if (isNotVerified) {
    return (
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-medium">
        <div className="text-center">
          <span className="material-symbols-outlined mb-4 text-5xl text-neutral-900">
            mark_email_read
          </span>
          <h1 className="font-heading text-2xl font-bold text-neutral-900">
            {t('verifyYourEmail')}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-500">
            {t('verifyYourEmailMessage')}
          </p>

          {resendState === 'sent' ? (
            <p className="mt-4 text-sm text-green-600">
              {t('verificationResent')}
            </p>
          ) : null}

          {resendState === 'error' ? (
            <p className="mt-4 text-sm text-red-600">
              {t('errors.Failed to send verification email')}
            </p>
          ) : null}

          <button
            type="button"
            onClick={handleResend}
            disabled={resendState === 'sending' || resendState === 'sent'}
            className="mt-6 inline-block rounded-lg bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resendState === 'sending'
              ? t('loading')
              : t('resendVerificationEmail')}
          </button>

          <div className="mt-4">
            <Link
              href="/login"
              className="text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-900"
              onClick={() => window.location.reload()}
            >
              {t('backToLogin')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-medium">
      <div className="mb-8 text-center">
        <h1 className="font-heading text-2xl font-bold text-neutral-900">
          {t('welcomeBack')}
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          {t('loginSubtitle')}
        </p>
      </div>

      {displayError && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {t(`errors.${displayError}`) || displayError}
        </div>
      )}

      <form action={formAction} className="space-y-5">
        {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-medium text-neutral-700"
          >
            {t('email')}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={t('emailPlaceholder')}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-sm font-medium text-neutral-700"
          >
            {t('password')}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
          />
        </div>

        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-sm text-neutral-500 transition-colors hover:text-neutral-900"
          >
            {t('forgotPassword')}
          </Link>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-neutral-900 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? t('loading') : t('signIn')}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-500">
        {t('noAccount')}{' '}
        <Link
          href="/register"
          className="font-medium text-neutral-900 transition-colors hover:underline"
        >
          {t('signUp')}
        </Link>
      </p>
    </div>
  );
}
