import { eq } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export const findPotByWedding = async (db: Database, weddingId: number) => {
  return db.query.pots.findFirst({
    where: (pots, { eq, isNull, and }) => and(
      eq(pots.weddingId, weddingId),
      isNull(pots.deletedAt)
    ),
  });
};

export const findPotByWeddingWithRelation = async (db: Database, weddingId: number) => {
  return db.query.pots.findFirst({
    where: (pots, { eq, isNull, and }) => and(
      eq(pots.weddingId, weddingId),
      isNull(pots.deletedAt)
    ),
    with: {
      wedding: true,
    },
  });
};

export const createPot = async (
  db: Database,
  input: typeof schema.pots.$inferInsert
) => {
  const [pot] = await db
    .insert(schema.pots)
    .values(input)
    .returning();

  return pot;
};

export const updatePot = async (
  db: Database,
  id: number,
  input: Partial<Omit<typeof schema.pots.$inferInsert, "id" | "createdAt" | "weddingId">>
) => {
  const [pot] = await db
    .update(schema.pots)
    .set(input)
    .where(eq(schema.pots.id, id))
    .returning();

  return pot;
};

export const softDeletePot = async (db: Database, id: number) => {
  const [pot] = await db
    .update(schema.pots)
    .set({ deletedAt: new Date() })
    .where(eq(schema.pots.id, id))
    .returning();

  return pot;
};

export async function findPotByWeddingFull(db: Database, weddingId: number) {
  return db.query.pots.findFirst({
    where: (pots, { eq, isNull, and }) => and(
      eq(pots.weddingId, weddingId),
      isNull(pots.deletedAt)
    ),
    with: {
      items: {
        where: (items, { isNull }) => isNull(items.deletedAt),
        orderBy: (items, { asc }) => [asc(items.sortOrder)],
      },
    },
  });
}

