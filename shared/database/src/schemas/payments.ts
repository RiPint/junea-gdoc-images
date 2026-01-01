import {
  pgTable,
  serial,
  integer,
  varchar,
  text,
  doublePrecision,
  timestamp,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { budgetItems } from "./budget-items";

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  budgetItemId: integer("budget_item_id")
    .references(() => budgetItems.id)
    .notNull(),
  amount: doublePrecision("amount").notNull(),
  paidAt: timestamp("paid_at").defaultNow().notNull(),
  method: varchar("method", { length: 100 }),
  reference: varchar("reference", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});

export const paymentsRelations = relations(payments, ({ one }) => ({
  budgetItem: one(budgetItems, {
    fields: [payments.budgetItemId],
    references: [budgetItems.id],
  }),
}));

export type Payment = typeof payments.$inferSelect;
export type NewPayment = typeof payments.$inferInsert;
