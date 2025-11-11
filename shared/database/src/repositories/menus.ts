import { eq } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export const findMenuWithGuests = async (db: Database, id: number) => {
  return db.query.menus.findFirst({
    where: (menus, { eq, isNull, and }) => and(
      eq(menus.id, id),
      isNull(menus.deletedAt)
    ),
    with: {
      guests: true,
    },
  });
};

export const findMenusByWedding = async (db: Database, weddingId: number) => {
  return db.query.menus.findMany({
    where: (menus, { eq, isNull, and }) => and(
      eq(menus.weddingId, weddingId),
      isNull(menus.deletedAt)
    ),
    orderBy: (menus, { asc }) => [asc(menus.name)],
  });
};

export const createMenu = async (
  db: Database,
  input: typeof schema.menus.$inferInsert
) => {
  const [menu] = await db
    .insert(schema.menus)
    .values(input)
    .returning();

  return menu;
};

export const updateMenu = async (
  db: Database,
  id: number,
  input: Partial<Omit<typeof schema.menus.$inferInsert, "id" | "createdAt">>
) => {
  const [menu] = await db
    .update(schema.menus)
    .set(input)
    .where(eq(schema.menus.id, id))
    .returning();

  return menu;
};

export const softDeleteMenu = async (db: Database, id: number) => {
  const [menu] = await db
    .update(schema.menus)
    .set({ deletedAt: new Date() })
    .where(eq(schema.menus.id, id))
    .returning();

  return menu;
};

