'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { AuthInput } from '@/components/auth/auth-input';
import { AuthButton } from '@/components/auth/auth-button';
import { AuthError } from '@/components/auth/auth-error';
import { AuthSuccess } from '@/components/auth/auth-success';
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
        <AuthSuccess
          icon="check"
          title={t('passwordResetSuccess')}
          description={t('passwordResetSuccessMessage')}
          linkHref="/login"
          linkLabel={t('signIn')}
        />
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

      <AuthError message={state?.error ? (t(`errors.${state.error}`) || state.error) : null} />

      <form action={formAction} className="space-y-5">
        <input type="hidden" name="token" value={token} />

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-sm font-medium text-neutral-700"
          >
            {t('newPassword')}
          </label>
          <AuthInput
            id="password"
            name="password"
            type="password"
            required
            autoComplete="new-password"
            placeholder="••••••••"
            minLength={10}
            pattern="(?=.*[A-Z])(?=.*[^A-Za-z0-9\s]).{10,}"
            title={t('passwordRequirements')}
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
          <AuthInput
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            required
            autoComplete="new-password"
            placeholder="••••••••"
            minLength={10}
          />
        </div>

        <AuthButton isPending={isPending}>
          {isPending ? t('loading') : t('resetPassword')}
        </AuthButton>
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
