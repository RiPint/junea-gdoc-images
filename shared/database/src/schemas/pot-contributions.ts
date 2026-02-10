import { pgTable, serial, text, integer, varchar, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { pots } from "./pots";
import { potItems } from "./pot-items";

export const potContributions = pgTable("pot_contributions", {
  id: serial("id").primaryKey(),
  potId: integer("pot_id")
    .references(() => pots.id)
    .notNull(),
  potItemId: integer("pot_item_id")
    .references(() => potItems.id),
  contributorName: varchar("contributor_name", { length: 255 }).notNull(),
  contributorEmail: varchar("contributor_email", { length: 255 }).notNull(),
  amount: doublePrecision("amount").notNull(),
  message: text("message"),
  whaTransactionId: varchar("wha_transaction_id", { length: 255 }),
  paymentStatus: varchar("payment_status", { length: 50 }).default("pending").notNull(),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});

export const potContributionsRelations = relations(potContributions, ({ one }) => ({
  pot: one(pots, {
    fields: [potContributions.potId],
    references: [pots.id],
  }),
  potItem: one(potItems, {
    fields: [potContributions.potItemId],
    references: [potItems.id],
  }),
}));

export type PotContribution = typeof potContributions.$inferSelect;
export type NewPotContribution = typeof potContributions.$inferInsert;
