'use client';

import { useActionState, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { login, resendVerificationEmail, type AuthActionResult } from '@actions/authentik';

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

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

  if (isNotVerified) {
    return (
      <div className="flex flex-col items-center text-center">
        <span className="material-symbols-outlined mb-4 text-5xl text-neutral-900">
          mark_email_read
        </span>
        <h4 className="text-neutral-700">{t('verifyYourEmail')}</h4>
        <p className="mt-3 text-sm leading-relaxed text-neutral-500">
          {t('verifyYourEmailMessage')}
        </p>

        {resendState === 'sent' && (
          <p className="mt-4 text-sm text-green-600">{t('verificationResent')}</p>
        )}
        {resendState === 'error' && (
          <p className="mt-4 text-sm text-red-600">
            {t('errors.Failed to send verification email')}
          </p>
        )}

        <button
          type="button"
          onClick={handleResend}
          disabled={resendState === 'sending' || resendState === 'sent'}
          className="mt-6 rounded-full bg-[#FF696C] px-8 py-2.5 text-[13px] font-medium tracking-tight text-cream-50 transition-colors hover:bg-[#ff5558] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {resendState === 'sending' ? t('loading') : t('resendVerificationEmail')}
        </button>

        <Link
          href="/login"
          className="mt-4 text-xs font-medium text-neutral-500 hover:text-neutral-700"
          onClick={() => window.location.reload()}
        >
          {t('backToLogin')}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="mb-8">
        <h4 className="text-neutral-700">{t('welcomeBack')}</h4>
        <p className="mt-2 text-xs tracking-tight text-neutral-500">
          {t('loginSubtitle')}
        </p>
      </div>

      {/* Social auth buttons */}
      <div className="flex gap-3">
        <button
          type="button"
          className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#E5DFD1] px-4 py-2 text-[13px] font-medium tracking-tight text-neutral-700 transition-colors hover:bg-cream-50"
        >
          <GoogleIcon />
          {t('continueWithGoogle')}
        </button>
        <button
          type="button"
          className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#E5DFD1] px-4 py-2 text-[13px] font-medium tracking-tight text-neutral-700 transition-colors hover:bg-cream-50"
        >
          <AppleIcon />
          {t('continueWithApple')}
        </button>
      </div>

      {/* Divider */}
      <div className="my-6 flex items-center gap-4">
        <div className="flex-1 border-t border-[#E5DFD1]" />
        <span className="text-xs text-neutral-500">{t('or')}</span>
        <div className="flex-1 border-t border-[#E5DFD1]" />
      </div>

      {/* Error */}
      {displayError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {t(`errors.${displayError}`) || displayError}
        </div>
      )}

      {/* Form */}
      <form action={formAction} className="flex flex-col gap-4">
        {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}

        <div>
          <label htmlFor="email" className="mb-1 block text-xs text-neutral-500">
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
            className="w-full rounded-xl border border-[#E5DFD1] bg-white/60 px-3 py-2 text-xs text-neutral-700 placeholder:text-neutral-400 focus:border-neutral-700 focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="password" className="text-xs text-neutral-500">
              {t('password')}
            </label>
            <Link
              href="/forgot-password"
              className="text-xs text-neutral-400 transition-colors hover:text-neutral-700"
            >
              {t('forgotPassword')}
            </Link>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            className="w-full rounded-xl border border-[#E5DFD1] bg-white/60 px-3 py-2 text-xs text-neutral-700 placeholder:text-neutral-400 focus:border-neutral-700 focus:outline-none"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className="mt-2 w-full rounded-full bg-[#FF696C] py-2.5 text-[13px] font-medium tracking-tight text-cream-50 transition-colors hover:bg-[#ff5558] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? t('loading') : `${t('signIn')} \u2192`}
        </button>
      </form>

      {/* Register link */}
      <p className="mt-6 text-center text-xs text-neutral-500">
        {t('noAccount')}{' '}
        <Link href="/register" className="font-medium text-black underline hover:text-neutral-700">
          {t('signUp')}
        </Link>
      </p>
    </div>
  );
}
