/**
 * Signed impersonation tokens for admin → website user impersonation
 *
 * Token format: base64url(payload).base64url(hmac)
 * Payload: { pk: number, exp: number }
 * TTL: 60 seconds
 */

import { createHmac, timingSafeEqual } from "crypto";

const TOKEN_EXPIRY_SECONDS = 60;

function getSecret(): string {
  const secret = process.env.IMPERSONATE_SECRET;
  if (!secret) {
    throw new Error("IMPERSONATE_SECRET must be configured");
  }
  return secret;
}

function toBase64Url(str: string): string {
  return Buffer.from(str).toString("base64url");
}

function fromBase64Url(str: string): string {
  return Buffer.from(str, "base64url").toString("utf8");
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

export function generateImpersonateToken(userPk: number): string {
  const exp = Date.now() + TOKEN_EXPIRY_SECONDS * 1000;
  const payload = JSON.stringify({ pk: userPk, exp });
  const encoded = toBase64Url(payload);
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export function verifyImpersonateToken(token: string): { pk: number } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  const expectedSignature = sign(encoded);

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSignature);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(fromBase64Url(encoded));

    if (typeof payload.pk !== "number" || typeof payload.exp !== "number") {
      return null;
    }

    if (Date.now() > payload.exp) return null;

    return { pk: payload.pk };
  } catch {
    return null;
  }
}
