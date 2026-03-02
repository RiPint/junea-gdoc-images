import { pgTable, serial, varchar, text, timestamp, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { weddingStatusEnum } from "./enums";
import { categories } from "./categories";
import { menus } from "./menus";
import { guests } from "./guests";
import { rsvpHistory } from "./rsvp-history";
import { pots } from "./pots";
import { budgetItems } from "./budget-items";
import { vendors } from "./vendors";
import { rsvpFormConfigs } from "./rsvp-form-configs";
import { weddingSites } from "./wedding-sites";

export const weddings = pgTable("weddings", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  organizerId: varchar("organizer_id", { length: 255 }),
  weddingDate: timestamp("wedding_date"),
  location: text("location"),
  setupCompleted: boolean("setup_completed").default(false).notNull(),
  status: weddingStatusEnum("status").default("active").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});

export const weddingsRelations = relations(weddings, ({ one, many }) => ({
  pot: one(pots, {
    fields: [weddings.id],
    references: [pots.weddingId],
  }),
  rsvpFormConfig: one(rsvpFormConfigs, {
    fields: [weddings.id],
    references: [rsvpFormConfigs.weddingId],
  }),
  weddingSite: one(weddingSites, {
    fields: [weddings.id],
    references: [weddingSites.weddingId],
  }),
  categories: many(categories),
  menus: many(menus),
  guests: many(guests),
  rsvpHistory: many(rsvpHistory),
  budgetItems: many(budgetItems),
  vendors: many(vendors),
}));

export type Wedding = typeof weddings.$inferSelect;
export type NewWedding = typeof weddings.$inferInsert;

