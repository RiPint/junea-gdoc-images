import { eq } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export const findWeddingSiteByWeddingId = async (db: Database, weddingId: number) => {
  return db.query.weddingSites.findFirst({
    where: (weddingSites, { eq }) => eq(weddingSites.weddingId, weddingId),
  });
};

export const findWeddingSiteBySlug = async (db: Database, slug: string) => {
  return db.query.weddingSites.findFirst({
    where: (weddingSites, { eq }) => eq(weddingSites.slug, slug),
    with: {
      wedding: true,
    },
  });
};

export const findWeddingSiteById = async (db: Database, id: string) => {
  return db.query.weddingSites.findFirst({
    where: (weddingSites, { eq }) => eq(weddingSites.id, id),
  });
};

export const createWeddingSite = async (
  db: Database,
  input: typeof schema.weddingSites.$inferInsert
) => {
  const [site] = await db
    .insert(schema.weddingSites)
    .values(input)
    .returning();

  return site;
};

export const updateWeddingSite = async (
  db: Database,
  id: string,
  input: Partial<Omit<typeof schema.weddingSites.$inferInsert, "id" | "createdAt" | "weddingId">>
) => {
  const [site] = await db
    .update(schema.weddingSites)
    .set(input)
    .where(eq(schema.weddingSites.id, id))
    .returning();

  return site;
};

export const updateWeddingSiteByWeddingId = async (
  db: Database,
  weddingId: number,
  input: Partial<Omit<typeof schema.weddingSites.$inferInsert, "id" | "createdAt" | "weddingId">>
) => {
  const [site] = await db
    .update(schema.weddingSites)
    .set(input)
    .where(eq(schema.weddingSites.weddingId, weddingId))
    .returning();

  return site;
};

export const deleteWeddingSite = async (db: Database, id: string) => {
  const [site] = await db
    .delete(schema.weddingSites)
    .where(eq(schema.weddingSites.id, id))
    .returning();

  return site;
};
