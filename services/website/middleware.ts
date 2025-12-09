import { auth } from '@/lib/auth';
import createIntlMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './src/i18n/routing';

// Create the i18n middleware
const intlMiddleware = createIntlMiddleware(routing);

export default async function middleware(request: NextRequest) {
  const { pathname } = new URL(request.url);

  // Skip middleware for static files, internal Next.js routes, and PostHog
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/_vercel') ||
    pathname.startsWith('/ingest') || // PostHog proxy
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // First, handle i18n routing to set up locale context
  const i18nResponse = intlMiddleware(request);

  // Get the session from NextAuth.js
  const session = await auth();

  // Remove locale prefix to check the actual route
  // Handles both /account (fr) and /en/account (en)
  const pathnameWithoutLocale = pathname.startsWith('/en')
    ? pathname.slice(3) // Remove '/en' prefix
    : pathname; // French has no prefix

  // Protected routes: redirect to sign in if no session
  if (pathnameWithoutLocale.startsWith('/account') && !session?.user) {
    const signInUrl = new URL('/api/auth/signin', request.url);
    signInUrl.searchParams.set('callbackUrl', request.url);
    return NextResponse.redirect(signInUrl);
  }

  // Return the i18n response if it exists
  return i18nResponse || NextResponse.next();
}

export const config = {
  // Match all pathnames except for static files, internal routes, and PostHog
  matcher: [
    // Match all pathnames except for
    // - … if they start with `/api`, `/_next`, `/_vercel`, `/ingest`
    // - … the ones containing a dot (e.g. `favicon.ico`)
    '/((?!api|_next|_vercel|ingest|.*\\..*).*)',
  ],
};
