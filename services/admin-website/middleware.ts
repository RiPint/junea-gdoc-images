import NextAuth from 'next-auth';
import { authConfig } from '@/lib/auth';

const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  matcher: [
    // Match all pathnames except for
    // - … if they start with `/api`, `/_next`, `/_vercel`
    // - … the ones containing a dot (e.g. `favicon.ico`)
    '/((?!api|_next|_vercel|.*\\..*).*)',
  ],
};

