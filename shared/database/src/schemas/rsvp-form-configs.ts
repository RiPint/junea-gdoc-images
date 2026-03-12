import {
  pgTable,
  serial,
  integer,
  varchar,
  text,
  jsonb,
  timestamp,
  boolean,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { weddings } from "./weddings";

export type QuestionType = "multiple_choice" | "single_choice" | "text";

export type RsvpTextField = {
  id: string;
  placeholder: string;
};

export type RsvpQuestionConfig = {
  id: string;
  title: string;
  type: QuestionType;
  required: boolean;
  options?: string[];
  textFields?: RsvpTextField[];
  isDefault?: boolean;
};

/** @deprecated Legacy field config — kept for migration reference only */
export type LegacyRsvpFieldConfig = {
  id: string;
  type: "text" | "number" | "yes_no" | "date" | "single_choice";
  placeholder: string;
  required: boolean;
  options?: string[];
};

export const rsvpFormConfigs = pgTable("rsvp_form_configs", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id")
    .references(() => weddings.id)
    .notNull()
    .unique(),
  theme: varchar("theme", { length: 50 }).default("elegant").notNull(),
  coverImage: text("cover_image"),
  title: varchar("title", { length: 255 }).notNull(),
  subtitle: varchar("subtitle", { length: 255 }).notNull(),
  questions: jsonb("questions").$type<RsvpQuestionConfig[]>().notNull(),
  allowPlusOne: boolean("allow_plus_one").default(true).notNull(),
  allowChildren: boolean("allow_children").default(true).notNull(),
  individualResponse: boolean("individual_response").default(false).notNull(),
  password: varchar("password", { length: 255 }),
  titleFont: varchar("title_font", { length: 100 }),
  backgroundColor: varchar("background_color", { length: 20 }),
  textColor: varchar("text_color", { length: 20 }),
  accentColor: varchar("accent_color", { length: 20 }),
  coverImageHeight: integer("cover_image_height").default(200),
  coverImagePosition: varchar("cover_image_position", { length: 20 }).default("center"),
  childrenAgeThreshold: integer("children_age_threshold").default(12),
  isPublished: boolean("is_published").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  deletedAt: timestamp("deleted_at"),
});

export const rsvpFormConfigsRelations = relations(rsvpFormConfigs, ({ one }) => ({
  wedding: one(weddings, {
    fields: [rsvpFormConfigs.weddingId],
    references: [weddings.id],
  }),
}));

export type RsvpFormConfig = typeof rsvpFormConfigs.$inferSelect;
export type NewRsvpFormConfig = typeof rsvpFormConfigs.$inferInsert;
