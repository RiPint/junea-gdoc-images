'use client';

import { useActionState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { AuthInput } from '@/components/auth/auth-input';
import { AuthButton } from '@/components/auth/auth-button';
import { AuthError } from '@/components/auth/auth-error';
import { AuthSuccess } from '@/components/auth/auth-success';
import { forgotPassword, type AuthActionResult } from '@actions/authentik';

export function ForgotPasswordForm() {
  const t = useTranslations('auth');
  const [state, formAction, isPending] = useActionState<AuthActionResult | null, FormData>(
    forgotPassword,
    null
  );

  if (state?.success) {
    return (
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-medium">
        <AuthSuccess
          icon="check"
          title={t('checkEmail')}
          description={t('resetEmailSent')}
          linkHref="/login"
          linkLabel={t('backToLogin')}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-medium">
      <div className="mb-8 text-center">
        <h1 className="font-heading text-2xl font-bold text-neutral-900">
          {t('resetPassword')}
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          {t('resetPasswordSubtitle')}
        </p>
      </div>

      <AuthError message={state?.error ? (t(`errors.${state.error}`) || state.error) : null} />

      <form action={formAction} className="space-y-5">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-medium text-neutral-700"
          >
            {t('email')}
          </label>
          <AuthInput
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={t('emailPlaceholder')}
          />
        </div>

        <AuthButton isPending={isPending}>
          {isPending ? t('loading') : t('sendResetLink')}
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
