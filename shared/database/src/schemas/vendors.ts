import {
  pgTable,
  pgEnum,
  serial,
  integer,
  varchar,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { weddings } from "./weddings";
import { budgetItems } from "./budget-items";

export const vendorCategoryEnum = pgEnum("vendor_category", [
  "traiteur",
  "photographe",
  "videaste",
  "dj",
  "fleuriste",
  "lieu",
  "decoration",
  "wedding_planner",
  "patissier",
  "coiffure_maquillage",
  "animation",
  "transport",
  "papeterie",
  "officiant",
  "autre",
]);

export type VendorCategory = (typeof vendorCategoryEnum.enumValues)[number];

export const vendors = pgTable("vendors", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id")
    .references(() => weddings.id)
    .notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  category: vendorCategoryEnum("category").notNull(),
  contact: varchar("contact", { length: 255 }),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 50 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});

export const vendorsRelations = relations(vendors, ({ one, many }) => ({
  wedding: one(weddings, {
    fields: [vendors.weddingId],
    references: [weddings.id],
  }),
  budgetItems: many(budgetItems),
}));

export type Vendor = typeof vendors.$inferSelect;
export type NewVendor = typeof vendors.$inferInsert;
