import { NextResponse } from 'next/server';
import { encode } from 'next-auth/jwt';
import { verifyImpersonateToken } from '@/lib/impersonate-token';
import { getUserByPk } from '@/lib/authentik-client';

const useSecureCookies = process.env.AUTH_URL?.startsWith('https://') ?? false;
const cookiePrefix = useSecureCookies ? '__Secure-' : '';
const cookieName = `${cookiePrefix}authjs.session-token`;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.json({ error: 'Missing token' }, { status: 400 });
  }

  const payload = verifyImpersonateToken(token);
  if (!payload) {
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
  }

  const user = await getUserByPk(payload.pk);
  if (!user || !user.is_active) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
  }

  // Mint a NextAuth JWT session token
  const jwt = await encode({
    token: {
      id: String(user.pk),
      name: user.name,
      email: user.email,
      sub: String(user.pk),
    },
    secret,
    salt: cookieName,
  });

  const response = NextResponse.redirect(new URL('/dashboard', request.url));

  response.cookies.set(cookieName, jwt, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: useSecureCookies,
  });

  return response;
}
