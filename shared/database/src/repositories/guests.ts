import { eq, and, isNull, isNotNull } from "drizzle-orm";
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
        where: (rsvpHistory, { isNull }) => isNull(rsvpHistory.deletedAt),
        orderBy: (rsvpHistory, { desc }) => [desc(rsvpHistory.createdAt)],
      },
      children: {
        where: (children, { isNull }) => isNull(children.deletedAt),
        with: {
          menu: true,
        },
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

export async function findGuestByEmailAndWedding(
  db: Database,
  email: string,
  weddingId: number
) {
  return db.query.guests.findFirst({
    where: (guests, { eq, and, isNull }) =>
      and(
        eq(guests.contact, email),
        eq(guests.weddingId, weddingId),
        isNull(guests.deletedAt)
      ),
  });
}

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

export async function findGuestsByWeddingForDuplicateCheck(db: Database, weddingId: number) {
  return db.query.guests.findMany({
    where: (guests, { eq, isNull, and, or }) => and(
      eq(guests.weddingId, weddingId),
      isNull(guests.deletedAt),
      or(isNull(guests.isChild), eq(guests.isChild, false)),
    ),
    columns: {
      id: true,
      name: true,
      contact: true,
    },
  });
}

export async function softDeleteChildGuests(db: Database, parentGuestId: number) {
  return db
    .update(schema.guests)
    .set({ deletedAt: new Date() })
    .where(
      and(
        eq(schema.guests.parentGuestId, parentGuestId),
        eq(schema.guests.isChild, true),
        isNull(schema.guests.deletedAt),
      ),
    );
}

export async function setGuestDuplicateIds(
  db: Database,
  guestId: number,
  duplicateIds: number[],
) {
  return db
    .update(schema.guests)
    .set({ duplicateOfGuestIds: duplicateIds })
    .where(eq(schema.guests.id, guestId));
}

export async function clearGuestDuplicateIds(db: Database, guestId: number) {
  return db
    .update(schema.guests)
    .set({ duplicateOfGuestIds: null })
    .where(eq(schema.guests.id, guestId));
}

export async function dismissDuplicateAlertsByWedding(db: Database, weddingId: number) {
  // Set to empty array (not null) to mark as "dismissed"
  // null = never detected, [] = dismissed, [ids] = active
  // Only touch guests that actually have duplicate data (not null)
  return db
    .update(schema.guests)
    .set({ duplicateOfGuestIds: [] })
    .where(
      and(
        eq(schema.guests.weddingId, weddingId),
        isNull(schema.guests.deletedAt),
        isNotNull(schema.guests.duplicateOfGuestIds),
      ),
    );
}

export const softDeleteGuest = async (db: Database, id: number) => {
  const [guest] = await db
    .update(schema.guests)
    .set({ deletedAt: new Date() })
    .where(eq(schema.guests.id, id))
    .returning();

  return guest;
};
