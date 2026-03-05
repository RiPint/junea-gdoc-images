'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { resetPassword, type AuthActionResult } from '@actions/authentik';

type ResetPasswordFormProps = {
  token: string;
};

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const t = useTranslations('auth');
  const [state, formAction, isPending] = useActionState<AuthActionResult | null, FormData>(
    resetPassword,
    null
  );

  if (state?.success) {
    return (
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-medium">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
            <span className="material-symbols-outlined text-green-600">check</span>
          </div>
          <h1 className="font-heading text-2xl font-bold text-neutral-900">
            {t('passwordResetSuccess')}
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            {t('passwordResetSuccessMessage')}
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

  return (
    <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-medium">
      <div className="mb-8 text-center">
        <h1 className="font-heading text-2xl font-bold text-neutral-900">
          {t('setNewPassword')}
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          {t('setNewPasswordSubtitle')}
        </p>
      </div>

      {state?.error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {t(`errors.${state.error}`) || state.error}
        </div>
      )}

      <form action={formAction} className="space-y-5">
        <input type="hidden" name="token" value={token} />

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-sm font-medium text-neutral-700"
          >
            {t('newPassword')}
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

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-neutral-900 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? t('loading') : t('resetPassword')}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-500">
        <Link
          href="/login"
          className="font-medium text-neutral-900 transition-colors hover:underline"
        >
          {t('backToLogin')}
        </Link>
      </p>
    </div>
  );
}
