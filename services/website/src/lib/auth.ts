import NextAuth from 'next-auth';
import type { NextAuthConfig } from 'next-auth';

// Determine if we should use secure cookies (HTTPS)
// AUTH_URL starting with https:// means we're behind HTTPS
const useSecureCookies = process.env.AUTH_URL?.startsWith('https://') ?? false;

// Cookie prefix changes based on secure mode
const cookiePrefix = useSecureCookies ? '__Secure-' : '';

const authConfig: NextAuthConfig = {
  secret: process.env.AUTH_SECRET,
  // Trust the host header in production (required for proxied deployments)
  trustHost: true,
  // Enable debug logging to diagnose auth issues
  debug: process.env.AUTH_DEBUG === 'true',
  // Use secure cookies only when behind HTTPS
  useSecureCookies,
  // Explicit cookie configuration for HTTP deployments
  cookies: {
    sessionToken: {
      name: `${cookiePrefix}authjs.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: useSecureCookies,
      },
    },
    callbackUrl: {
      name: `${cookiePrefix}authjs.callback-url`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: useSecureCookies,
      },
    },
    csrfToken: {
      name: `${cookiePrefix}authjs.csrf-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: useSecureCookies,
      },
    },
    pkceCodeVerifier: {
      name: `${cookiePrefix}authjs.pkce.code_verifier`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: useSecureCookies,
        maxAge: 60 * 15, // 15 minutes
      },
    },
    state: {
      name: `${cookiePrefix}authjs.state`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: useSecureCookies,
        maxAge: 60 * 15, // 15 minutes
      },
    },
    nonce: {
      name: `${cookiePrefix}authjs.nonce`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: useSecureCookies,
      },
    },
  },
  providers: [
    {
      id: 'authentik',
      name: 'Authentik',
      type: 'oidc',
      issuer: process.env.AUTH_AUTHENTIK_ISSUER,
      clientId: process.env.AUTH_AUTHENTIK_CLIENT_ID,
      clientSecret: process.env.AUTH_AUTHENTIK_CLIENT_SECRET,
      authorization: {
        params: {
          scope: 'openid profile email',
        },
      },
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name || profile.preferred_username,
          email: profile.email,
          image: profile.picture,
          firstName: profile.given_name,
          lastName: profile.family_name,
        };
      },
    },
  ],
  callbacks: {
    // Authorize callback for middleware protection
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const { pathname } = request.nextUrl;

      // Remove locale prefix to check the actual route
      const pathnameWithoutLocale = pathname.startsWith('/en')
        ? pathname.slice(3)
        : pathname;

      // Protected routes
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
      const isProtectedRoute = protectedRoutes.some((route) =>
        pathnameWithoutLocale.startsWith(route)
      );

      if (isProtectedRoute && !isLoggedIn) {
        return false; // Redirect to sign-in
      }

      return true;
    },
    jwt({ token, user, profile }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
      }
      if (profile) {
        token.firstName = profile.given_name as string | undefined;
        token.lastName = profile.family_name as string | undefined;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.firstName = token.firstName as string | undefined;
        session.user.lastName = token.lastName as string | undefined;
        if (token.name) session.user.name = token.name as string;
        if (token.email) session.user.email = token.email as string;
        if (token.picture) session.user.image = token.picture as string;
      }
      return session;
    },
  },
};

export const { handlers, signIn, signOut, auth } = NextAuth(authConfig);

// Export config for use in middleware
export { authConfig };

// Type augmentation for NextAuth.js
declare module 'next-auth' {
  interface User {
    firstName?: string;
    lastName?: string;
  }

  interface Session {
    user: User & {
      id: string;
      firstName?: string;
      lastName?: string;
    };
  }
}
