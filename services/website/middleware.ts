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
  '/setup',
];

// Auth routes that should redirect to dashboard if already logged in
const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password'];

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

function isAuthRoute(pathname: string): boolean {
  const route = getRouteWithoutLocale(pathname);
  return authRoutes.some((authRoute) => route.startsWith(authRoute));
}

function getLocaleFromPath(pathname: string): string {
  return pathname.startsWith('/en') ? 'en' : 'fr';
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

  const useSecureCookies =
    process.env.AUTH_URL?.startsWith('https://') ?? false;

  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
    secureCookie: useSecureCookies,
  });

  // Check if user is authenticated for protected routes
  if (isProtectedRoute(pathname)) {
    if (!token) {
      const locale = getLocaleFromPath(pathname);
      const loginPath = locale === 'en' ? '/en/login' : '/login';
      const signInUrl = new URL(loginPath, request.url);
      // Use pathname + search only (not full URL) to avoid internal Docker addresses
      const callbackPath = request.nextUrl.pathname + request.nextUrl.search;
      signInUrl.searchParams.set('callbackUrl', callbackPath);
      return NextResponse.redirect(signInUrl);
    }
  }

  // Redirect authenticated users who haven't completed setup
  if (token && !token.setupCompleted) {
    const route = getRouteWithoutLocale(pathname);
    const needsSetup = route === '/' || (isProtectedRoute(pathname) && !route.startsWith('/setup'));
    if (needsSetup) {
      const locale = getLocaleFromPath(pathname);
      const setupPath = locale === 'en' ? '/en/setup' : '/setup';
      return NextResponse.redirect(new URL(setupPath, request.url));
    }
  }

  // Redirect authenticated users away from auth pages
  if (isAuthRoute(pathname) && token) {
    const locale = getLocaleFromPath(pathname);
    const homePath = locale === 'en' ? '/en' : '/';
    return NextResponse.redirect(new URL(homePath, request.url));
  }

  // Show landing page for unauthenticated users at root
  const route = getRouteWithoutLocale(pathname);
  if (route === '/' && !token) {
    const locale = getLocaleFromPath(pathname);
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/landing`;
    return NextResponse.rewrite(url);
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
