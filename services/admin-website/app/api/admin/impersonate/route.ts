import { NextResponse } from 'next/server';
import { createHmac } from 'crypto';
import { auth } from '@/lib/auth';

const TOKEN_EXPIRY_SECONDS = 60;

function getSecret(): string {
  const secret = process.env.IMPERSONATE_SECRET;
  if (!secret) {
    throw new Error('IMPERSONATE_SECRET must be configured');
  }
  return secret;
}

function toBase64Url(str: string): string {
  return Buffer.from(str).toString('base64url');
}

function sign(payload: string): string {
  return createHmac('sha256', getSecret()).update(payload).digest('base64url');
}

function generateImpersonateToken(userPk: number): string {
  const exp = Date.now() + TOKEN_EXPIRY_SECONDS * 1000;
  const payload = JSON.stringify({ pk: userPk, exp });
  const encoded = toBase64Url(payload);
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const websiteUrl = process.env.WEBSITE_URL;
  if (!websiteUrl) {
    return NextResponse.json({ error: 'WEBSITE_URL not configured' }, { status: 500 });
  }

  const body = await request.json();
  const { organizerId } = body;

  if (!organizerId || typeof organizerId !== 'string') {
    return NextResponse.json({ error: 'organizerId is required' }, { status: 400 });
  }

  const pk = parseInt(organizerId, 10);
  if (isNaN(pk)) {
    return NextResponse.json({ error: 'Invalid organizerId' }, { status: 400 });
  }

  // Any authenticated admin can impersonate any organizer — this is by design
  // since all admin users are trusted internal staff.
  const token = generateImpersonateToken(pk);
  const url = `${websiteUrl.replace(/\/+$/, '')}/api/impersonate?token=${token}`;

  return NextResponse.json({ url });
}
