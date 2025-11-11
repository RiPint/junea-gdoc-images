import { pgTable, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { guests } from "./guests";
import { weddings } from "./weddings";
import { attendanceStatusEnum } from "./enums";

export const rsvpHistory = pgTable("rsvp_history", {
  id: serial("id").primaryKey(),
  guestId: integer("guest_id")
    .references(() => guests.id)
    .notNull(),
  eventType: attendanceStatusEnum("event_type").notNull(),
  weddingId: integer("wedding_id").references(() => weddings.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});

export const rsvpHistoryRelations = relations(rsvpHistory, ({ one }) => ({
  guest: one(guests, {
    fields: [rsvpHistory.guestId],
    references: [guests.id],
  }),
  wedding: one(weddings, {
    fields: [rsvpHistory.weddingId],
    references: [weddings.id],
  }),
}));

export type RsvpHistory = typeof rsvpHistory.$inferSelect;
export type NewRsvpHistory = typeof rsvpHistory.$inferInsert;

