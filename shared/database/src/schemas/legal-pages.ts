import { pgTable, pgEnum, serial, varchar, text, timestamp, unique } from "drizzle-orm/pg-core";

export const legalPageSlugEnum = pgEnum("legal_page_slug", [
  "mentions_legales",
  "cgu",
  "cgv",
  "privacy_policy",
]);

export type LegalPageSlug = (typeof legalPageSlugEnum.enumValues)[number];

export const legalPages = pgTable(
  "legal_pages",
  {
    id: serial("id").primaryKey(),
    slug: legalPageSlugEnum("slug").notNull(),
    locale: varchar("locale", { length: 5 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    content: text("content").notNull().default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
  },
  (table) => [unique("legal_pages_slug_locale_unique").on(table.slug, table.locale)],
);

export type LegalPage = typeof legalPages.$inferSelect;
export type NewLegalPage = typeof legalPages.$inferInsert;
