import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import type { NextAuthConfig } from 'next-auth';
import { authenticateUser } from './authentik-client';
import { getDatabase, findWeddingsByOrganizer } from '@junea/database';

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
    // OIDC provider for OAuth flow (kept as fallback)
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
    // Credentials provider for custom login form
    Credentials({
      id: 'credentials',
      name: 'Email and Password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const result = await authenticateUser(
          credentials.email as string,
          credentials.password as string
        );

        if (!result.success || !result.user) {
          return null;
        }

        return {
          id: String(result.user.pk),
          email: result.user.email,
          name: result.user.name,
        };
      },
    }),
  ],
  pages: {
    signIn: '/login',
    error: '/login',
  },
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
        '/wedding-site',
        '/setup',
      ];
      const isProtectedRoute = protectedRoutes.some((route) =>
        pathnameWithoutLocale.startsWith(route)
      );

      if (isProtectedRoute && !isLoggedIn) {
        return false; // Redirect to sign-in
      }

      return true;
    },
    async jwt({ token, user, profile, trigger, session }) {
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
      // On sign in or when token is missing setupCompleted, check DB
      if ((trigger === 'signIn' || token.setupCompleted === undefined) && token.id) {
        const db = getDatabase();
        const weddings = await findWeddingsByOrganizer(db, token.id as string);
        const wedding = weddings[0];
        token.setupCompleted = wedding?.setupCompleted ?? false;
      }
      // On session update (after setup completion), refresh the flag
      if (trigger === 'update' && session?.setupCompleted !== undefined) {
        token.setupCompleted = session.setupCompleted as boolean;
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
