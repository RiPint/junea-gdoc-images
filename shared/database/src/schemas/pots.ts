import { pgTable, serial, text, integer, varchar, boolean, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { weddings } from "./weddings";
import { potItems } from "./pot-items";
import { potContributions } from "./pot-contributions";

export const pots = pgTable("pots", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id")
    .references(() => weddings.id)
    .notNull()
    .unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  objective: text("objective"),
  goal: doublePrecision("goal").notNull(),
  mode: varchar("mode", { length: 20 }).default("free").notNull(),
  theme: varchar("theme", { length: 50 }).default("elegant").notNull(),
  titleFont: varchar("title_font", { length: 100 }),
  backgroundColor: varchar("background_color", { length: 20 }),
  textColor: varchar("text_color", { length: 20 }),
  accentColor: varchar("accent_color", { length: 20 }),
  coverImage: text("cover_image"),
  coverImageHeight: integer("cover_image_height").default(200),
  coverImagePosition: varchar("cover_image_position", { length: 20 }).default("center"),
  isPublished: boolean("is_published").default(false).notNull(),
  whaAccountId: varchar("wha_account_id", { length: 255 }),
  whaWalletId: varchar("wha_wallet_id", { length: 255 }),
  whaBankAccountId: varchar("wha_bank_account_id", { length: 255 }),
  kycStatus: varchar("kyc_status", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});

export const potsRelations = relations(pots, ({ one, many }) => ({
  wedding: one(weddings, {
    fields: [pots.weddingId],
    references: [weddings.id],
  }),
  items: many(potItems),
  contributions: many(potContributions),
}));

export type Pot = typeof pots.$inferSelect;
export type NewPot = typeof pots.$inferInsert;

