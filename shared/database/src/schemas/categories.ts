import { pgTable, serial, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { guests } from "./guests";
import { weddings } from "./weddings";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  weddingId: integer("wedding_id").references(() => weddings.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  wedding: one(weddings, {
    fields: [categories.weddingId],
    references: [weddings.id],
  }),
  guests: many(guests),
}));

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;

