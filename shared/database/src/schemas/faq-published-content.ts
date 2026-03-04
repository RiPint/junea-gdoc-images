import { pgTable, serial, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";

export const faqPublishedContent = pgTable("faq_published_content", {
  id: serial("id").primaryKey(),
  locale: varchar("locale", { length: 5 }).notNull().unique(),
  items: jsonb("items").notNull().$type<{ question: string; answer: string }[]>().default([]),
  publishedAt: timestamp("published_at").defaultNow().notNull(),
});

export type FaqPublishedContent = typeof faqPublishedContent.$inferSelect;
