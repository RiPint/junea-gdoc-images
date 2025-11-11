import { pgTable, serial, text, integer, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { weddings } from "./weddings";

export const pots = pgTable("pots", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id")
    .references(() => weddings.id)
    .notNull()
    .unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  objective: text("objective"),
  goal: doublePrecision("goal").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});

export const potsRelations = relations(pots, ({ one }) => ({
  wedding: one(weddings, {
    fields: [pots.weddingId],
    references: [weddings.id],
  }),
}));

export type Pot = typeof pots.$inferSelect;
export type NewPot = typeof pots.$inferInsert;

