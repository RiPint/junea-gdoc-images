import { pgTable, serial, integer, varchar, text, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { guests } from "./guests";
import { weddings } from "./weddings";

export const rsvpResponses = pgTable("rsvp_responses", {
  id: serial("id").primaryKey(),
  guestId: integer("guest_id")
    .references(() => guests.id)
    .notNull(),
  weddingId: integer("wedding_id")
    .references(() => weddings.id)
    .notNull(),
  questionId: varchar("question_id", { length: 50 }).notNull(),
  fieldId: varchar("field_id", { length: 50 }).notNull(),
  value: text("value").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});

export const rsvpResponsesRelations = relations(rsvpResponses, ({ one }) => ({
  guest: one(guests, {
    fields: [rsvpResponses.guestId],
    references: [guests.id],
  }),
  wedding: one(weddings, {
    fields: [rsvpResponses.weddingId],
    references: [weddings.id],
  }),
}));

export type RsvpResponse = typeof rsvpResponses.$inferSelect;
export type NewRsvpResponse = typeof rsvpResponses.$inferInsert;
