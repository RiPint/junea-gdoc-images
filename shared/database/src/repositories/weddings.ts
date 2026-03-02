import { eq } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export const findWeddingsByOrganizer = async (db: Database, organizerId: string) => {
  return db.query.weddings.findMany({
    where: (weddings, { eq, isNull, and }) => and(
      eq(weddings.organizerId, organizerId),
      isNull(weddings.deletedAt)
    ),
    // Prefer completed setup records if duplicates exist for an organizer.
    orderBy: (weddings, { desc }) => [desc(weddings.setupCompleted), desc(weddings.createdAt)],
  });
};

export const findWeddingById = async (db: Database, id: number) => {
  return db.query.weddings.findFirst({
    where: (weddings, { eq, isNull, and }) => and(
      eq(weddings.id, id),
      isNull(weddings.deletedAt)
    ),
  });
};

export const createWedding = async (
  db: Database,
  input: typeof schema.weddings.$inferInsert
) => {
  const [wedding] = await db
    .insert(schema.weddings)
    .values(input)
    .returning();

  return wedding;
};

export const updateWedding = async (
  db: Database,
  id: number,
  input: Partial<Omit<typeof schema.weddings.$inferInsert, "id" | "createdAt">>
) => {
  const [wedding] = await db
    .update(schema.weddings)
    .set(input)
    .where(eq(schema.weddings.id, id))
    .returning();

  return wedding;
};

export const softDeleteWedding = async (db: Database, id: number) => {
  const [wedding] = await db
    .update(schema.weddings)
    .set({ deletedAt: new Date() })
    .where(eq(schema.weddings.id, id))
    .returning();

  return wedding;
};

export const suspendWedding = async (db: Database, id: number) => {
  const [wedding] = await db
    .update(schema.weddings)
    .set({ status: "suspended" })
    .where(eq(schema.weddings.id, id))
    .returning();

  return wedding;
};

export const unsuspendWedding = async (db: Database, id: number) => {
  const [wedding] = await db
    .update(schema.weddings)
    .set({ status: "active" })
    .where(eq(schema.weddings.id, id))
    .returning();

  return wedding;
};
