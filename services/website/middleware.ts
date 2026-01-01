import createIntlMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { routing } from './src/i18n/routing';

// Create the i18n middleware
const intlMiddleware = createIntlMiddleware(routing);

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

export default async function middleware(request: NextRequest) {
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
  if (isProtectedRoute(pathname)) {
    const token = await getToken({
      req: request,
      secret: process.env.AUTH_SECRET,
    });

    if (!token) {
      const signInUrl = new URL('/api/auth/signin', request.url);
      signInUrl.searchParams.set('callbackUrl', request.url);
      return NextResponse.redirect(signInUrl);
    }
  }

  // Let next-intl handle all i18n routing
  return intlMiddleware(request);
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
