import { pgTable, serial, text, integer, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { pots } from "./pots";

export const potItems = pgTable("pot_items", {
  id: serial("id").primaryKey(),
  potId: integer("pot_id")
    .references(() => pots.id)
    .notNull(),
  title: text("title").notNull(),
  description: text("description"),
  targetAmount: doublePrecision("target_amount").notNull(),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});

export const potItemsRelations = relations(potItems, ({ one }) => ({
  pot: one(pots, {
    fields: [potItems.potId],
    references: [pots.id],
  }),
}));

export type PotItem = typeof potItems.$inferSelect;
export type NewPotItem = typeof potItems.$inferInsert;
