import { authkit } from '@workos-inc/authkit-nextjs';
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
    pathname.startsWith('/login') ||  // Auth routes
    pathname.startsWith('/callback') || // Auth callback
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // First, handle i18n routing to set up locale context
  // This processes locale detection and may redirect
  const i18nResponse = intlMiddleware(request);
  
  // Get the potentially updated request after i18n processing
  const processedRequest = i18nResponse || request;

  // Auth object contains the session, response headers and an authorization
  // URL in the case that the session isn't valid. This method will automatically
  // handle setting the cookie and refreshing the session
  const {
    session,
    headers: authkitHeaders,
    authorizationUrl,
  } = await authkit(request, {
    debug: true,
  });

  // Remove locale prefix to check the actual route
  // Handles both /account (fr) and /en/account (en)
  const pathnameWithoutLocale = pathname.startsWith('/en')
    ? pathname.slice(3) // Remove '/en' prefix
    : pathname; // French has no prefix

  // Control of what to do when there's no session on a protected route
  // is left to the developer
  if (pathnameWithoutLocale.startsWith('/account') && !session.user) {
    console.log('No session on protected path');

    // Preserve AuthKit headers on redirects (e.g., cookies)
    const response = NextResponse.redirect(authorizationUrl || '/');
    for (const [key, value] of authkitHeaders) {
      if (key.toLowerCase() === 'set-cookie') {
        response.headers.append(key, value);
      } else {
        response.headers.set(key, value);
      }
    }
    return response;
  }

  // If i18n returned a response (redirect or rewrite), add auth headers to it
  if (i18nResponse) {
    for (const [key, value] of authkitHeaders) {
      if (key.toLowerCase() === 'set-cookie') {
        i18nResponse.headers.append(key, value);
      } else {
        i18nResponse.headers.set(key, value);
      }
    }
    return i18nResponse;
  }

  // No i18n response, create new response with auth headers
  const response = NextResponse.next();
  for (const [key, value] of authkitHeaders) {
    if (key.toLowerCase() === 'set-cookie') {
      response.headers.append(key, value);
    } else {
      response.headers.set(key, value);
    }
  }

  return response;
}

export const config = {
  // Match all pathnames except for static files, internal routes, and PostHog
  matcher: [
    // Match all pathnames except for
    // - … if they start with `/api`, `/_next`, `/_vercel`, `/ingest`
    // - … auth routes `/login`, `/callback`
    // - … the ones containing a dot (e.g. `favicon.ico`)
    '/((?!api|_next|_vercel|ingest|login|callback|.*\\..*).*)',
  ],
};
