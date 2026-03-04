import { eq } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export function findPublishedFaqByLocale(db: Database, locale: string) {
  return db.query.faqPublishedContent.findFirst({
    where: (table, { eq }) => eq(table.locale, locale),
  });
}

export function findAllPublishedFaq(db: Database) {
  return db.select().from(schema.faqPublishedContent);
}

export async function upsertPublishedFaq(
  db: Database,
  locale: string,
  items: { question: string; answer: string }[],
) {
  const [result] = await db
    .insert(schema.faqPublishedContent)
    .values({ locale, items, publishedAt: new Date() })
    .onConflictDoUpdate({
      target: [schema.faqPublishedContent.locale],
      set: { items, publishedAt: new Date() },
    })
    .returning();
  return result;
}
