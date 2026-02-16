import { createHmac, timingSafeEqual } from "crypto";

const WHA_API_URL = process.env.WHA_API_URL || "https://test-emoney-services.w-ha.com";
const WHA_ACCESS_KEY = process.env.WHA_API_ACCESS_KEY || "";
const WHA_SECRET_KEY = process.env.WHA_API_SECRET_KEY || "";
const WHA_API_VERSION = "1";

function buildAuthorization(timestamp: string, body?: string): string {
  // StringToSign = api_access_key:timestamp:version:request_body
  const stringToSign = `${WHA_ACCESS_KEY}:${timestamp}:${WHA_API_VERSION}:${body ?? ""}`;
  const signature = createHmac("sha256", WHA_SECRET_KEY)
    .update(stringToSign)
    .digest("hex");
  // Authorization: AUTH api_access_key:timestamp:version:sign
  return `AUTH ${WHA_ACCESS_KEY}:${timestamp}:${WHA_API_VERSION}:${signature}`;
}

export async function whaFetch<T>(
  method: string,
  path: string,
  body?: Record<string, unknown>
): Promise<T> {
  const timestamp = Date.now().toString();
  const bodyString = body ? JSON.stringify(body) : undefined;
  const url = `${WHA_API_URL}${path}`;
  const authorization = buildAuthorization(timestamp, bodyString);

  console.log(`[wha-client] ${method} ${url}`, bodyString ? `body: ${bodyString}` : "");

  const response = await fetch(url, {
    method: method.toUpperCase(),
    headers: {
      "Content-Type": "application/json",
      "Authorization": authorization,
    },
    body: bodyString,
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "Unknown error");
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
