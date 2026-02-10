import { eq } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export function findPotItemsByPot(db: Database, potId: number) {
  return db.query.potItems.findMany({
    where: (items, { eq, isNull, and }) => and(
      eq(items.potId, potId),
      isNull(items.deletedAt)
    ),
    orderBy: (items, { asc }) => [asc(items.sortOrder)],
  });
}

export async function createPotItem(
  db: Database,
  input: typeof schema.potItems.$inferInsert
) {
  const [item] = await db
    .insert(schema.potItems)
    .values(input)
    .returning();
  return item;
}

export async function updatePotItem(
  db: Database,
  id: number,
  input: Partial<Omit<typeof schema.potItems.$inferInsert, "id" | "createdAt" | "potId">>
) {
  const [item] = await db
    .update(schema.potItems)
    .set(input)
    .where(eq(schema.potItems.id, id))
    .returning();
  return item;
}

export async function softDeletePotItem(db: Database, id: number) {
  const [item] = await db
    .update(schema.potItems)
    .set({ deletedAt: new Date() })
    .where(eq(schema.potItems.id, id))
    .returning();
  return item;
}

export async function reorderPotItems(db: Database, items: { id: number; sortOrder: number }[]) {
  for (const item of items) {
    await db
      .update(schema.potItems)
      .set({ sortOrder: item.sortOrder })
      .where(eq(schema.potItems.id, item.id));
  }
}
