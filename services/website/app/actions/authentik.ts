'use server';

import { signIn } from '@/lib/auth';
import { createUser, initiatePasswordReset } from '@/lib/authentik-client';
import { redirect } from 'next/navigation';
import { AuthError } from 'next-auth';
import { loginSchema, registerSchema } from '@/lib/validation';

export type AuthActionResult = {
  success: boolean;
  error?: string;
};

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
  });
  if (!parsed.success) {
    const firstError = parsed.error.issues[0];
    if (firstError?.path.includes('confirmPassword') && firstError?.message === 'Passwords do not match') {
      return { success: false, error: 'Passwords do not match' };
    }
    if (firstError?.path.includes('password')) {
      return { success: false, error: 'Password must be at least 8 characters' };
    }
    return { success: false, error: 'Email and password are required' };
  }
  const { email, password } = parsed.data;

  // Create user in Authentik
  const result = await createUser({ email, password });

  if (!result.success) {
    return { success: false, error: result.error || 'Registration failed' };
  }

  // Auto-login after registration
  try {
    await signIn('credentials', {
      email,
      password,
      redirect: false,
    });
  } catch {
    // Registration succeeded but login failed - redirect to login page
    redirect('/login?registered=true');
    return { success: true }; // Never reached
  }

  redirect('/');
  return { success: true }; // Never reached due to redirect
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

  // Always return success to prevent email enumeration
  await initiatePasswordReset(email);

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

  if (password.length < 8) {
    return { success: false, error: 'Password must be at least 8 characters' };
  }

  // TODO: Implement token validation and password reset
  // This requires configuring Authentik's recovery flow
  return {
    success: false,
    error: 'Password reset is handled via email link. Please check your inbox.',
  };
}
