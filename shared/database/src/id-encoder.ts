import Sqids from "sqids";

// Single Sqids instance with consistent configuration
// Using a shuffled alphabet provides obfuscation and prevents ID enumeration
const sqids = new Sqids({
  alphabet: "4vtqslFH89ujxYNKTdD0e2kQwZEyaUz5CPAXmJSMG3nW7cBLfI1Rg6ioprVbhO",
  minLength: 5,
});

/**
 * Encode a numeric ID to a URL-safe string
 */
export function encodeId(id: number): string {
  return sqids.encode([id]);
}

/**
 * Decode a URL slug back to the original numeric ID
 * @returns The original numeric ID, or null if invalid
 */
export function decodeId(slug: string): number | null {
  try {
    const decoded = sqids.decode(slug);
    if (decoded.length !== 1) {
      return null;
    }
    return decoded[0];
  } catch {
    return null;
  }
}

/**
 * Validate and decode an ID from a URL parameter
 * Throws an error if the slug is invalid
 */
export function decodeIdOrThrow(slug: string, entityName = "Resource"): number {
  const id = decodeId(slug);
  if (id === null) {
    throw new Error(`Invalid ${entityName} ID`);
  }
  return id;
}

/**
 * Check if a string is a valid encoded ID
 */
export function isValidEncodedId(slug: string): boolean {
  return decodeId(slug) !== null;
}
