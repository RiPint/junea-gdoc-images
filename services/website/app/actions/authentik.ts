'use server';

import { signIn } from '@/lib/auth';
import { createUser, activateUser, getUserByEmail, setUserPassword } from '@/lib/authentik-client';
import { redirect } from 'next/navigation';
import { AuthError } from 'next-auth';
import { authPasswordErrorMessage, authPasswordSchema, loginSchema, registerSchema } from '@/lib/validation';
import { generateVerificationToken, verifyToken } from '@/lib/verification-token';
import { generatePasswordResetToken, verifyPasswordResetToken } from '@/lib/password-reset-token';
import { sendEmail } from '@/lib/email';

export type AuthActionResult = {
  success: boolean;
  error?: string;
};

function getAppUrl(): string {
  const url = process.env.APP_URL;
  if (!url) {
    throw new Error('APP_URL must be configured');
  }
  // Strip trailing slash
  return url.replace(/\/+$/, '');
}

/**
 * Sanitize callback URL to ensure it's a relative path
 * Prevents redirects to external URLs or internal Docker addresses
 */
function sanitizeCallbackUrl(url: string | null): string {
  if (!url) return '/';

  // If it's already a relative path, use it
  if (url.startsWith('/') && !url.startsWith('//')) {
    return url;
  }

  // If it's an absolute URL, extract just the pathname
  try {
    const parsed = new URL(url);
    return parsed.pathname + parsed.search;
  } catch {
    return '/';
  }
}

function buildVerificationEmail(verifyUrl: string): string {
  return `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
      <h2 style="color: #171717; margin-bottom: 16px;">Bienvenue sur Junea</h2>
      <p style="color: #525252; line-height: 1.6;">
        Cliquez sur le bouton ci-dessous pour confirmer votre adresse email et activer votre compte.
      </p>
      <a href="${verifyUrl}"
         style="display: inline-block; margin: 24px 0; padding: 12px 24px; background: #171717; color: #fff; text-decoration: none; border-radius: 8px; font-weight: 500;">
        Confirmer mon email
      </a>
      <p style="color: #a3a3a3; font-size: 13px; line-height: 1.5;">
        Ce lien expire dans 30 minutes. Si vous n'avez pas créé de compte, ignorez cet email.
      </p>
    </div>
  `;
}

function buildPasswordResetEmail(resetUrl: string): string {
  return `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
      <h2 style="color: #171717; margin-bottom: 16px;">Réinitialisation du mot de passe</h2>
      <p style="color: #525252; line-height: 1.6;">
        Cliquez sur le bouton ci-dessous pour choisir un nouveau mot de passe.
      </p>
      <a href="${resetUrl}"
         style="display: inline-block; margin: 24px 0; padding: 12px 24px; background: #171717; color: #fff; text-decoration: none; border-radius: 8px; font-weight: 500;">
        Réinitialiser mon mot de passe
      </a>
      <p style="color: #a3a3a3; font-size: 13px; line-height: 1.5;">
        Ce lien expire dans 30 minutes. Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
      </p>
    </div>
  `;
}

/**
 * Login with email and password
 */
export async function login(
  _prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  const callbackUrl = sanitizeCallbackUrl(formData.get('callbackUrl') as string);

  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) {
    return { success: false, error: 'Email and password are required' };
  }
  const { email, password } = parsed.data;

  try {
    await signIn('credentials', {
      email,
      password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      // Check if the user exists but is inactive (unverified email)
      const user = await getUserByEmail(email);
      if (user && !user.is_active) {
        return { success: false, error: 'account_not_verified' };
      }
      return { success: false, error: 'Invalid email or password' };
    }
    throw error;
  }

  redirect(callbackUrl);
  return { success: true }; // Never reached due to redirect
}

/**
 * Register a new user
 */
export async function register(
  _prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  const parsed = registerSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
    acceptCgu: formData.get('acceptCgu') === 'on',
  });
  if (!parsed.success) {
    const firstError = parsed.error.issues[0];
    if (firstError?.path.includes('confirmPassword') && firstError?.message === 'Passwords do not match') {
      return { success: false, error: 'Passwords do not match' };
    }
    if (firstError?.path.includes('password')) {
      return { success: false, error: authPasswordErrorMessage };
    }
    if (firstError?.path.includes('acceptCgu')) {
      return { success: false, error: 'CGU must be accepted' };
    }
    return { success: false, error: 'Email and password are required' };
  }
  const { email, password } = parsed.data;

  // Create user in Authentik (is_active: false)
  const result = await createUser({ email, password });

  if (!result.success) {
    // If email already registered, check if account is inactive and resend verification
    if (result.error === 'Email already registered') {
      const existingUser = await getUserByEmail(email);
      if (existingUser && !existingUser.is_active) {
        // Update password in case user is retrying with a different one
        await setUserPassword(existingUser.pk, password);
        return await sendVerificationEmailToUser(existingUser.pk, email);
      }
    }
    return { success: false, error: result.error || 'Registration failed' };
  }

  // Generate verification token and send email
  return await sendVerificationEmailToUser(result.user!.pk, email);
}

/**
 * Send verification email to a user
 */
async function sendVerificationEmailToUser(
  userPk: number,
  email: string
): Promise<AuthActionResult> {
  const token = generateVerificationToken(userPk);
  const verifyUrl = `${getAppUrl()}/verify-email?token=${token}`;

  try {
    await sendEmail({
      to: email,
      subject: 'Confirmez votre email — Junea',
      html: buildVerificationEmail(verifyUrl),
    });
  } catch (error) {
    console.error('Failed to send verification email:', error);
    return { success: false, error: 'Failed to send verification email' };
  }

  return { success: true };
}

async function sendPasswordResetEmailToUser(
  userPk: number,
  email: string
): Promise<boolean> {
  const token = generatePasswordResetToken(userPk);
  const resetUrl = `${getAppUrl()}/reset-password?token=${token}`;

  try {
    await sendEmail({
      to: email,
      subject: 'Réinitialisez votre mot de passe — Junea',
      html: buildPasswordResetEmail(resetUrl),
    });
    return true;
  } catch (error) {
    console.error('Failed to send password reset email:', error);
    return false;
  }
}

/**
 * Verify email with token and activate user
 */
export async function verifyEmail(token: string): Promise<AuthActionResult> {
  const payload = verifyToken(token);

  if (!payload) {
    return { success: false, error: 'Invalid or expired verification link' };
  }

  const result = await activateUser(payload.pk);

  if (!result.success) {
    return { success: false, error: result.error || 'Failed to activate account' };
  }

  return { success: true };
}

/**
 * Resend verification email for an inactive account
 */
export async function resendVerificationEmail(
  email: string
): Promise<AuthActionResult> {
  const user = await getUserByEmail(email);

  if (!user || user.is_active) {
    // Don't reveal whether account exists
    return { success: true };
  }

  return await sendVerificationEmailToUser(user.pk, email);
}

/**
 * Initiate password reset
 */
export async function forgotPassword(
  _prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  const email = formData.get('email') as string;

  if (!email) {
    return { success: false, error: 'Email is required' };
  }

  const user = await getUserByEmail(email);
  if (user) {
    await sendPasswordResetEmailToUser(user.pk, email);
  }

  // Always return success to prevent email enumeration
  return { success: true };
}

/**
 * Reset password with token
 */
export async function resetPassword(
  _prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  const token = formData.get('token') as string;
  const password = formData.get('password') as string;
  const confirmPassword = formData.get('confirmPassword') as string;

  if (!token || !password) {
    return { success: false, error: 'Token and password are required' };
  }

  if (password !== confirmPassword) {
    return { success: false, error: 'Passwords do not match' };
  }

  const parsedPassword = authPasswordSchema.safeParse(password);
  if (!parsedPassword.success) {
    return { success: false, error: authPasswordErrorMessage };
  }

  const payload = verifyPasswordResetToken(token);
  if (!payload) {
    return { success: false, error: 'Invalid or expired reset link' };
  }

  const result = await setUserPassword(payload.pk, password);
  if (!result.success) {
    return { success: false, error: 'Failed to reset password' };
  }

  return { success: true };
}
