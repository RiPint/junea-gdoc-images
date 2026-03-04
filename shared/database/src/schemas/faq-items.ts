import { pgTable, serial, varchar, text, integer, timestamp } from "drizzle-orm/pg-core";

export const faqItems = pgTable("faq_items", {
  id: serial("id").primaryKey(),
  locale: varchar("locale", { length: 5 }).notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});

export type FaqEntry = typeof faqItems.$inferSelect;
export type NewFaqEntry = typeof faqItems.$inferInsert;
