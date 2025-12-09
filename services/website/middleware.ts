import NextAuth from 'next-auth';
import createIntlMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { authConfig } from '@/lib/auth';
import { routing } from './src/i18n/routing';

// Create the i18n middleware
const intlMiddleware = createIntlMiddleware(routing);

// Create NextAuth middleware with our config
const { auth } = NextAuth(authConfig);

export default auth(async function middleware(request: NextRequest) {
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

  // Handle i18n routing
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
