import { pgTable, serial, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { guests } from "./guests";
import { weddings } from "./weddings";

export const menus = pgTable("menus", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  weddingId: integer("wedding_id").references(() => weddings.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});

export const menusRelations = relations(menus, ({ one, many }) => ({
  wedding: one(weddings, {
    fields: [menus.weddingId],
    references: [weddings.id],
  }),
  guests: many(guests),
}));

export type Menu = typeof menus.$inferSelect;
export type NewMenu = typeof menus.$inferInsert;

