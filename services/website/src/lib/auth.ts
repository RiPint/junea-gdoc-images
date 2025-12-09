import NextAuth from 'next-auth';
import type { NextAuthConfig } from 'next-auth';

const authConfig: NextAuthConfig = {
  secret: process.env.AUTH_SECRET,
  // Trust the host header in production (required for proxied deployments)
  trustHost: true,
  providers: [
    {
      id: 'zitadel',
      name: 'Zitadel',
      type: 'oidc',
      issuer: process.env.AUTH_ZITADEL_ISSUER,
      clientId: process.env.AUTH_ZITADEL_CLIENT_ID,
      clientSecret: process.env.AUTH_ZITADEL_CLIENT_SECRET,
      authorization: {
        params: {
          scope: 'openid profile email',
        },
      },
      async profile(profile, tokens) {
        // Zitadel doesn't include profile claims in ID token by default,
        // so we fetch from the userinfo endpoint
        try {
          const response = await fetch(
            `${process.env.AUTH_ZITADEL_ISSUER}/oidc/v1/userinfo`,
            {
              headers: {
                Authorization: `Bearer ${tokens.access_token}`,
              },
            }
          );

          if (!response.ok) {
            console.error('Failed to fetch userinfo:', response.statusText);
            // Fallback to ID token claims only
            return {
              id: profile.sub,
              name: profile.name,
              email: profile.email,
              image: profile.picture,
              firstName: profile.given_name,
              lastName: profile.family_name,
            };
          }

          const userinfo = await response.json();
          const merged = { ...profile, ...userinfo };

          return {
            id: merged.sub,
            name: merged.name,
            email: merged.email,
            image: merged.picture,
            firstName: merged.given_name,
            lastName: merged.family_name,
          };
        } catch (error) {
          console.error('Error fetching userinfo:', error);
          // Fallback to ID token claims only
          return {
            id: profile.sub,
            name: profile.name,
            email: profile.email,
            image: profile.picture,
            firstName: profile.given_name,
            lastName: profile.family_name,
          };
        }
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
      const protectedRoutes = ['/account', '/dashboard', '/settings'];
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
