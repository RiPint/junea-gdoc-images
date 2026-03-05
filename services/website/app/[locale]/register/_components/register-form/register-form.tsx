'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { LegalPageDialog } from '@/components/legal-page-dialog/legal-page-dialog';
import { register, type AuthActionResult } from '@actions/authentik';

export function RegisterForm() {
  const t = useTranslations('auth');
  const [state, formAction, isPending] = useActionState<AuthActionResult | null, FormData>(
    register,
    null
  );

  // Show "check your email" screen after successful registration
  if (state?.success) {
    return (
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-medium">
        <div className="text-center">
          <span className="material-symbols-outlined mb-4 text-5xl text-neutral-900">
            mark_email_read
          </span>
          <h1 className="font-heading text-2xl font-bold text-neutral-900">
            {t('checkEmail')}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-500">
            {t('verificationEmailSent')}
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block text-sm font-medium text-neutral-900 transition-colors hover:underline"
          >
            {t('backToLogin')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-medium">
      <div className="mb-8 text-center">
        <h1 className="font-heading text-2xl font-bold text-neutral-900">
          {t('createAccount')}
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          {t('registerSubtitle')}
        </p>
      </div>

      {state?.error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {t(`errors.${state.error}`) || state.error}
        </div>
      )}

      <form action={formAction} className="space-y-5">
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
            autoComplete="new-password"
            placeholder="••••••••"
            minLength={10}
            pattern="(?=.*[A-Z])(?=.*[^A-Za-z0-9\s]).{10,}"
            title={t('passwordRequirements')}
            className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
          />
          <p className="mt-1 text-xs text-neutral-400">
            {t('passwordRequirements')}
          </p>
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-1.5 block text-sm font-medium text-neutral-700"
          >
            {t('confirmPassword')}
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            required
            autoComplete="new-password"
            placeholder="••••••••"
            minLength={10}
            className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
          />
        </div>

        <div className="flex items-start gap-2">
          <input
            id="acceptCgu"
            name="acceptCgu"
            type="checkbox"
            required
            className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
          />
          <div className="text-sm text-neutral-600">
            <label htmlFor="acceptCgu">{t('acceptCguPrefix')} </label>
            <LegalPageDialog
              slug="cgu"
              trigger={
                <span className="font-medium text-neutral-900 underline hover:text-neutral-700">
                  {t('acceptCguLink')}
                </span>
              }
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-neutral-900 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? t('loading') : t('signUp')}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-500">
        {t('hasAccount')}{' '}
        <Link
          href="/login"
          className="font-medium text-neutral-900 transition-colors hover:underline"
        >
          {t('signIn')}
        </Link>
      </p>
    </div>
  );
}
