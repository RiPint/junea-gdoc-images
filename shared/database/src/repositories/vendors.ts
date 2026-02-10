import { eq, isNull, and } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export function findVendorById(db: Database, id: number) {
  return db.query.vendors.findFirst({
    where: (vendors, { eq, isNull, and }) =>
      and(eq(vendors.id, id), isNull(vendors.deletedAt)),
    with: {
      budgetItems: {
        where: (budgetItems, { isNull }) => isNull(budgetItems.deletedAt),
      },
    },
  });
}

export function findVendorsByWedding(db: Database, weddingId: number) {
  return db.query.vendors.findMany({
    where: (vendors, { eq, isNull, and }) =>
      and(eq(vendors.weddingId, weddingId), isNull(vendors.deletedAt)),
    orderBy: (vendors, { asc }) => [asc(vendors.name)],
    with: {
      budgetItems: {
        where: (budgetItems, { isNull }) => isNull(budgetItems.deletedAt),
      },
    },
  });
}

export async function createVendor(
  db: Database,
  input: typeof schema.vendors.$inferInsert
) {
  const [vendor] = await db
    .insert(schema.vendors)
    .values(input)
    .returning();

  return vendor;
}

export async function updateVendor(
  db: Database,
  id: number,
  input: Partial<Omit<typeof schema.vendors.$inferInsert, "id" | "createdAt">>
) {
  const [vendor] = await db
    .update(schema.vendors)
    .set(input)
    .where(eq(schema.vendors.id, id))
    .returning();

  return vendor;
}

export async function softDeleteVendor(db: Database, id: number) {
  const [vendor] = await db
    .update(schema.vendors)
    .set({ deletedAt: new Date() })
    .where(eq(schema.vendors.id, id))
    .returning();

  return vendor;
}
