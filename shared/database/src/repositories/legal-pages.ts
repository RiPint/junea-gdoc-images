import { eq, and, asc } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";
import type { LegalPageSlug } from "../schemas";

export function findLegalPage(db: Database, slug: LegalPageSlug, locale: string) {
  return db.query.legalPages.findFirst({
    where: (legalPages, { eq, and }) =>
      and(eq(legalPages.slug, slug), eq(legalPages.locale, locale)),
  });
}

export function findAllLegalPages(db: Database) {
  return db.select()
    .from(schema.legalPages)
    .orderBy(asc(schema.legalPages.slug), asc(schema.legalPages.locale));
}

export async function upsertLegalPage(
  db: Database,
  input: { slug: LegalPageSlug; locale: string; title: string; content: string },
) {
  const [result] = await db
    .insert(schema.legalPages)
    .values(input)
    .onConflictDoUpdate({
      target: [schema.legalPages.slug, schema.legalPages.locale],
      set: { title: input.title, content: input.content, updatedAt: new Date() },
    })
    .returning();
  return result;
}
