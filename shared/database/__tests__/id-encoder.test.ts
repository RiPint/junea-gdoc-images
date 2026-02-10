import { describe, test, expect } from "bun:test";
import {
  encodeId,
  decodeId,
  decodeIdOrThrow,
  isValidEncodedId,
} from "../src/id-encoder";

describe("id-encoder", () => {
  test("encodeId returns a string of at least 5 characters", () => {
    const encoded = encodeId(1);
    expect(typeof encoded).toBe("string");
    expect(encoded.length).toBeGreaterThanOrEqual(5);
  });

  test("decodeId round-trips with encodeId", () => {
    const encoded = encodeId(42);
    const decoded = decodeId(encoded);
    expect(decoded).toBe(42);
  });

  test("decodeId returns null for garbage input", () => {
    expect(decodeId("!@#$%")).toBeNull();
  });

  test("decodeId returns null for empty string", () => {
    expect(decodeId("")).toBeNull();
  });

  test("decodeIdOrThrow returns number for valid slug", () => {
    const encoded = encodeId(99);
    expect(decodeIdOrThrow(encoded)).toBe(99);
  });

  test("decodeIdOrThrow throws with entity name in message", () => {
    expect(() => decodeIdOrThrow("!@#$%", "guest")).toThrow("guest");
  });

  test("decodeIdOrThrow throws with default Resource message", () => {
    expect(() => decodeIdOrThrow("!@#$%")).toThrow("Resource");
  });

  test("isValidEncodedId returns true for valid and false for garbage", () => {
    const encoded = encodeId(1);
    expect(isValidEncodedId(encoded)).toBe(true);
    expect(isValidEncodedId("!@#$%")).toBe(false);
  });

  test("different IDs produce different slugs", () => {
    const slugs = [encodeId(1), encodeId(2), encodeId(3)];
    const unique = new Set(slugs);
    expect(unique.size).toBe(3);
  });

  test("large IDs encode and decode correctly", () => {
    const encoded = encodeId(999999);
    const decoded = decodeId(encoded);
    expect(decoded).toBe(999999);
  });
});
