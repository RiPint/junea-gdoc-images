import { pgTable, serial, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { categories } from "./categories";
import { menus } from "./menus";
import { rsvpHistory } from "./rsvp-history";
import { weddings } from "./weddings";
import { attendanceStatusEnum } from "./enums";

export const guests = pgTable("guests", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  categoryId: integer("category_id").references(() => categories.id),
  contact: varchar("contact", { length: 255 }),
  telephone: varchar("telephone", { length: 30 }),
  address: varchar("address", { length: 255 }),
  table: varchar("table", { length: 255 }),
  attendanceStatus: attendanceStatusEnum("attendance_status").default("created").notNull(),
  plusOneName: varchar("plus_one_name", { length: 255 }),
  menuId: integer("menu_id").references(() => menus.id),
  weddingId: integer("wedding_id").references(() => weddings.id),
  parentGuestId: integer("parent_guest_id"),
  isChild: boolean("is_child").default(false).notNull(),
  age: integer("age"),
  duplicateOfGuestIds: jsonb("duplicate_of_guest_ids").$type<number[]>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});

export const guestsRelations = relations(guests, ({ one, many }) => ({
  category: one(categories, {
    fields: [guests.categoryId],
    references: [categories.id],
  }),
  menu: one(menus, {
    fields: [guests.menuId],
    references: [menus.id],
  }),
  wedding: one(weddings, {
    fields: [guests.weddingId],
    references: [weddings.id],
  }),
  parentGuest: one(guests, {
    fields: [guests.parentGuestId],
    references: [guests.id],
    relationName: "parentChild",
  }),
  children: many(guests, {
    relationName: "parentChild",
  }),
  rsvpHistory: many(rsvpHistory),
}));

export type Guest = typeof guests.$inferSelect;
export type NewGuest = typeof guests.$inferInsert;

