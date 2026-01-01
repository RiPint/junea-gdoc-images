import createIntlMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import NextAuth from 'next-auth';
import { routing } from './src/i18n/routing';
import { authConfig } from './src/lib/auth';

// Create the i18n middleware
const intlMiddleware = createIntlMiddleware(routing);

// Create auth middleware
const { auth } = NextAuth(authConfig);

// Protected routes (without locale prefix)
const protectedRoutes = [
  '/account',
  '/dashboard',
  '/settings',
  '/budget',
  '/guests',
  '/rsvp',
  '/vendors',
  '/registry',
  '/seating-plan',
];

function isProtectedRoute(pathname: string): boolean {
  // Remove locale prefix to check the actual route
  const pathnameWithoutLocale = pathname.startsWith('/en')
    ? pathname.slice(3)
    : pathname.startsWith('/fr')
      ? pathname.slice(3)
      : pathname;

  return protectedRoutes.some((route) =>
    pathnameWithoutLocale.startsWith(route)
  );
}

export default auth(async function middleware(request) {
  const { pathname } = new URL(request.url);

  // Skip middleware for static files, internal Next.js routes, and PostHog
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/_vercel') ||
    pathname.startsWith('/ingest') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Check if user is authenticated for protected routes
  const isLoggedIn = !!request.auth?.user;
  if (isProtectedRoute(pathname) && !isLoggedIn) {
    const signInUrl = new URL('/api/auth/signin', request.url);
    signInUrl.searchParams.set('callbackUrl', request.url);
    return NextResponse.redirect(signInUrl);
  }

  // For root URL or French paths (no /en prefix), rewrite to /fr internally
  // This fixes the redirect loop on some deployments
  if (pathname === '/' || (!pathname.startsWith('/en') && !pathname.startsWith('/fr'))) {
    const url = request.nextUrl.clone();
    url.pathname = `/fr${pathname}`;
    return NextResponse.rewrite(url);
  }

  // Handle i18n routing for other paths
  return intlMiddleware(request);
});

export const config = {
  // Match all pathnames except for static files, internal routes, and PostHog
  matcher: [
    // Match all pathnames except for
    // - … if they start with `/api`, `/_next`, `/_vercel`, `/ingest`
    // - … the ones containing a dot (e.g. `favicon.ico`)
    '/((?!api|_next|_vercel|ingest|.*\\..*).*)',
  ],
};
