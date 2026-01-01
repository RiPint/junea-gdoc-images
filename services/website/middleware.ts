import createIntlMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';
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

function getRouteWithoutLocale(pathname: string): string {
  if (pathname.startsWith('/en')) {
    return pathname.slice(3) || '/';
  }
  if (pathname.startsWith('/fr')) {
    return pathname.slice(3) || '/';
  }
  return pathname;
}

function isProtectedRoute(pathname: string): boolean {
  const route = getRouteWithoutLocale(pathname);
  return protectedRoutes.some((protectedRoute) =>
    route.startsWith(protectedRoute)
  );
}

export default auth(async function middleware(request) {
  const pathname = request.nextUrl.pathname;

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
    // Build callback URL - for non-prefixed routes, add /fr prefix
    const needsLocalePrefix = !pathname.startsWith('/en') && !pathname.startsWith('/fr');
    const callbackPath = needsLocalePrefix ? `/fr${pathname}` : pathname;

    const signInUrl = new URL('/api/auth/signin', request.url);
    signInUrl.searchParams.set('callbackUrl', new URL(callbackPath, request.url).toString());
    return NextResponse.redirect(signInUrl);
  }

  // Let next-intl handle all i18n routing (including French default without prefix)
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
