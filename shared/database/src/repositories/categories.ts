import { eq } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export const findCategoryWithGuests = async (db: Database, id: number) => {
  return db.query.categories.findFirst({
    where: (categories, { eq, isNull, and }) => and(
      eq(categories.id, id),
      isNull(categories.deletedAt)
    ),
    with: {
      guests: true,
    },
  });
};

export const findCategoriesByWedding = async (db: Database, weddingId: number) => {
  return db.query.categories.findMany({
    where: (categories, { eq, isNull, and }) => and(
      eq(categories.weddingId, weddingId),
      isNull(categories.deletedAt)
    ),
    orderBy: (categories, { asc }) => [asc(categories.name)],
  });
};

export const createCategory = async (
  db: Database,
  input: typeof schema.categories.$inferInsert
) => {
  const [category] = await db
    .insert(schema.categories)
    .values(input)
    .returning();

  return category;
};

export const updateCategory = async (
  db: Database,
  id: number,
  input: Partial<Omit<typeof schema.categories.$inferInsert, "id" | "createdAt">>
) => {
  const [category] = await db
    .update(schema.categories)
    .set(input)
    .where(eq(schema.categories.id, id))
    .returning();

  return category;
};

export const softDeleteCategory = async (db: Database, id: number) => {
  const [category] = await db
    .update(schema.categories)
    .set({ deletedAt: new Date() })
    .where(eq(schema.categories.id, id))
    .returning();

  return category;
};

