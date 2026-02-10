import {
  pgTable,
  pgEnum,
  serial,
  integer,
  varchar,
  text,
  doublePrecision,
  timestamp,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { weddings } from "./weddings";
import { vendors } from "./vendors";
import { payments } from "./payments";

export const budgetItemStatusEnum = pgEnum("budget_item_status", [
  "pending",
  "to_pay",
  "deposit_paid",
  "paid",
]);

export type BudgetItemStatus = (typeof budgetItemStatusEnum.enumValues)[number];

export const budgetItems = pgTable("budget_items", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id")
    .references(() => weddings.id)
    .notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  vendorId: integer("vendor_id").references(() => vendors.id),
  estimatedAmount: doublePrecision("estimated_amount"),
  depositAmount: doublePrecision("deposit_amount"),
  status: budgetItemStatusEnum("status").default("pending").notNull(),
  notes: text("notes"),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});

export const budgetItemsRelations = relations(budgetItems, ({ one, many }) => ({
  wedding: one(weddings, {
    fields: [budgetItems.weddingId],
    references: [weddings.id],
  }),
  vendor: one(vendors, {
    fields: [budgetItems.vendorId],
    references: [vendors.id],
  }),
  payments: many(payments),
}));

export type BudgetItem = typeof budgetItems.$inferSelect;
export type NewBudgetItem = typeof budgetItems.$inferInsert;
