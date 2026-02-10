import { createHmac, timingSafeEqual } from "crypto";

const WHA_API_URL = process.env.WHA_API_URL || "https://test-emoney-services.w-ha.com";
const WHA_ACCESS_KEY = process.env.WHA_API_ACCESS_KEY || "";
const WHA_SECRET_KEY = process.env.WHA_API_SECRET_KEY || "";

function generateSignature(method: string, path: string, timestamp: string, body?: string): string {
  const payload = [method.toUpperCase(), path, timestamp, body || ""].join("\n");
  return createHmac("sha256", WHA_SECRET_KEY).update(payload).digest("hex");
}

export async function whaFetch<T>(
  method: string,
  path: string,
  body?: Record<string, unknown>
): Promise<T> {
  const timestamp = new Date().toISOString();
  const bodyString = body ? JSON.stringify(body) : undefined;
  const signature = generateSignature(method, path, timestamp, bodyString);

  const response = await fetch(`${WHA_API_URL}${path}`, {
    method: method.toUpperCase(),
    headers: {
      "Content-Type": "application/json",
      "X-Access-Key": WHA_ACCESS_KEY,
      "X-Timestamp": timestamp,
      "X-Signature": signature,
    },
    body: bodyString,
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "Unknown error");
    // Log full error server-side, but don't include W-HA response body in thrown error
    console.error(`W-HA API error ${response.status} on ${method} ${path}:`, errorBody);
    throw new Error(`W-HA API error ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function verifyWebhookSignature(
  payload: string,
  signature: string
): boolean {
  if (!signature || !WHA_SECRET_KEY) {
    return false;
  }

  const expected = createHmac("sha256", WHA_SECRET_KEY)
    .update(payload)
    .digest("hex");

  if (expected.length !== signature.length) {
    return false;
  }

  return timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(signature, "hex"));
}
