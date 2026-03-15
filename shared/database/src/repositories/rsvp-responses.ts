import { and, eq, isNull } from "drizzle-orm";
import type { Database } from "../client";
import * as schema from "../schemas";

export async function createRsvpResponses(
  db: Database,
  responses: Array<typeof schema.rsvpResponses.$inferInsert>
) {
  if (responses.length === 0) return [];

  return db.insert(schema.rsvpResponses).values(responses).returning();
}

export async function findRsvpResponsesByGuest(db: Database, guestId: number) {
  return db.query.rsvpResponses.findMany({
    where: (r, { eq, isNull, and }) =>
      and(eq(r.guestId, guestId), isNull(r.deletedAt)),
    orderBy: (r, { asc }) => [asc(r.questionId), asc(r.fieldId)],
  });
}

export async function findRsvpResponsesByWedding(db: Database, weddingId: number) {
  return db.query.rsvpResponses.findMany({
    where: (r, { eq, isNull, and }) =>
      and(eq(r.weddingId, weddingId), isNull(r.deletedAt)),
    with: {
      guest: true,
    },
  });
}

// Fetch ALL responses including soft-deleted (for historical answers)
export async function findAllRsvpResponsesByWedding(db: Database, weddingId: number) {
  return db.query.rsvpResponses.findMany({
    where: (r, { eq }) => eq(r.weddingId, weddingId),
    orderBy: (r, { desc }) => [desc(r.createdAt)],
  });
}

export async function updateRsvpResponseValue(
  db: Database,
  guestId: number,
  fieldId: string,
  value: string
) {
  return db
    .update(schema.rsvpResponses)
    .set({ value })
    .where(
      and(
        eq(schema.rsvpResponses.guestId, guestId),
        eq(schema.rsvpResponses.fieldId, fieldId),
        isNull(schema.rsvpResponses.deletedAt)
      )
    )
    .returning();
}

export async function softDeleteRsvpResponsesByGuest(db: Database, guestId: number) {
  return db
    .update(schema.rsvpResponses)
    .set({ deletedAt: new Date() })
    .where(and(eq(schema.rsvpResponses.guestId, guestId), isNull(schema.rsvpResponses.deletedAt)))
    .returning();
}
