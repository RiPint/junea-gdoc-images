import { eq, asc } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";
import type { NewFaqEntry } from "../schemas";

export function findFaqItemsByLocale(db: Database, locale: string) {
  return db
    .select()
    .from(schema.faqItems)
    .where(eq(schema.faqItems.locale, locale))
    .orderBy(asc(schema.faqItems.position));
}

export function findAllFaqItems(db: Database) {
  return db
    .select()
    .from(schema.faqItems)
    .orderBy(asc(schema.faqItems.locale), asc(schema.faqItems.position));
}

export async function createFaqItem(db: Database, input: Omit<NewFaqEntry, "id" | "createdAt" | "updatedAt">) {
  const [result] = await db.insert(schema.faqItems).values(input).returning();
  return result;
}

export async function updateFaqItem(
  db: Database,
  id: number,
  input: Partial<Pick<NewFaqEntry, "question" | "answer" | "position">>,
) {
  const [result] = await db
    .update(schema.faqItems)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(schema.faqItems.id, id))
    .returning();
  return result;
}

export async function deleteFaqItem(db: Database, id: number) {
  await db.delete(schema.faqItems).where(eq(schema.faqItems.id, id));
}

export async function reorderFaqItems(db: Database, items: { id: number; position: number }[]) {
  await db.transaction(async (tx) => {
    for (const item of items) {
      await tx
        .update(schema.faqItems)
        .set({ position: item.position, updatedAt: new Date() })
        .where(eq(schema.faqItems.id, item.id));
    }
  });
}
