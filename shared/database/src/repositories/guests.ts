import { eq } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export const findGuestById = async (db: Database, id: number) => {
  return db.query.guests.findFirst({
    where: (guests, { eq, isNull, and }) => and(
      eq(guests.id, id),
      isNull(guests.deletedAt)
    ),
  });
};

export const findGuestWithRelationsById = async (db: Database, id: number) => {
  return db.query.guests.findFirst({
    where: (guests, { eq, isNull, and }) => and(
      eq(guests.id, id),
      isNull(guests.deletedAt)
    ),
    with: {
      category: true,
      menu: true,
    },
  });
};

export const findGuestsByWedding = async (db: Database, weddingId: number) => {
  return db.query.guests.findMany({
    where: (guests, { eq, isNull, and }) => and(
      eq(guests.weddingId, weddingId),
      isNull(guests.deletedAt)
    ),
    orderBy: (guests, { asc }) => [asc(guests.name)],
    with: {
      category: true,
      menu: true,
      rsvpHistory: {
        orderBy: (rsvpHistory, { desc }) => [desc(rsvpHistory.createdAt)],
      },
    },
  });
};

export const findGuestsByWeddingLight = async (db: Database, weddingId: number) => {
  return db.query.guests.findMany({
    where: (guests, { eq, isNull, and }) => and(
      eq(guests.weddingId, weddingId),
      isNull(guests.deletedAt)
    ),
    orderBy: (guests, { asc }) => [asc(guests.name)],
    with: {
      category: true,
      menu: true,
    },
  });
};

export const createGuest = async (
  db: Database,
  input: typeof schema.guests.$inferInsert
) => {
  const [guest] = await db
    .insert(schema.guests)
    .values(input)
    .returning();

  return guest;
};

export const updateGuest = async (
  db: Database,
  id: number,
  input: Partial<Omit<typeof schema.guests.$inferInsert, "id" | "createdAt">>
) => {
  const [guest] = await db
    .update(schema.guests)
    .set(input)
    .where(eq(schema.guests.id, id))
    .returning();

  return guest;
};

export const softDeleteGuest = async (db: Database, id: number) => {
  const [guest] = await db
    .update(schema.guests)
    .set({ deletedAt: new Date() })
    .where(eq(schema.guests.id, id))
    .returning();

  return guest;
};

