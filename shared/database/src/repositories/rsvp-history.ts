import { eq } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export const listRsvpHistory = async (db: Database) => {
  return db.query.rsvpHistory.findMany({
    where: (rsvpHistory, { isNull }) => isNull(rsvpHistory.deletedAt),
    orderBy: (rsvpHistory, { desc }) => [desc(rsvpHistory.createdAt)],
    with: {
      guest: true,
    },
  });
};

export const findRsvpHistoryByGuest = async (db: Database, guestId: number) => {
  return db.query.rsvpHistory.findMany({
    where: (rsvpHistory, { eq, isNull, and }) => and(
      eq(rsvpHistory.guestId, guestId),
      isNull(rsvpHistory.deletedAt)
    ),
    orderBy: (rsvpHistory, { desc }) => [desc(rsvpHistory.createdAt)],
  });
};

export const findRsvpHistoryByEventType = async (
  db: Database,
  eventType: typeof schema.attendanceStatusEnum.enumValues[number]
) => {
  return db.query.rsvpHistory.findMany({
    where: (rsvpHistory, { eq, isNull, and }) => and(
      eq(rsvpHistory.eventType, eventType),
      isNull(rsvpHistory.deletedAt)
    ),
    orderBy: (rsvpHistory, { desc }) => [desc(rsvpHistory.createdAt)],
    with: {
      guest: true,
    },
  });
};

export const findRsvpHistoryByWedding = async (db: Database, weddingId: number) => {
  return db.query.rsvpHistory.findMany({
    where: (rsvpHistory, { eq, isNull, and }) => and(
      eq(rsvpHistory.weddingId, weddingId),
      isNull(rsvpHistory.deletedAt)
    ),
    orderBy: (rsvpHistory, { desc }) => [desc(rsvpHistory.createdAt)],
    with: {
      guest: true,
    },
  });
};

export const createRsvpHistory = async (
  db: Database,
  input: typeof schema.rsvpHistory.$inferInsert
) => {
  const [history] = await db
    .insert(schema.rsvpHistory)
    .values(input)
    .returning();

  return history;
};

export const softDeleteRsvpHistory = async (db: Database, id: number) => {
  const [history] = await db
    .update(schema.rsvpHistory)
    .set({ deletedAt: new Date() })
    .where(eq(schema.rsvpHistory.id, id))
    .returning();

  return history;
};

