import { getWeddingId } from "./wedding";
import { getDatabase, type Database } from "@junea/database";
import type { z } from "zod";

/**
 * Get the authenticated wedding ID or throw.
 * Use in server actions that require a wedding context.
 */
export async function getAuthenticatedWeddingId(): Promise<number> {
  const weddingId = await getWeddingId();
  if (!weddingId) {
    throw new Error("Unauthorized or no wedding found");
  }
  return weddingId;
}

/**
 * Validate input with a Zod schema and get authenticated wedding context.
 * Combines the two most common boilerplate patterns in server actions.
 */
export async function withValidation<T extends z.ZodType>(
  input: unknown,
  schema: T,
): Promise<{ data: z.infer<T>; weddingId: number; db: Database }> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Invalid input");
  }
  const weddingId = await getAuthenticatedWeddingId();
  return { data: parsed.data, weddingId, db: getDatabase() };
}
