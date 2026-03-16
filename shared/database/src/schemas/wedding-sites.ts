import {
  pgTable,
  uuid,
  integer,
  varchar,
  boolean,
  jsonb,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { weddings } from "./weddings";

export type WeddingSiteTheme = 'elegant' | 'dolce_vita' | 'romantique' | 'boheme';

export type TimelineEvent = {
  time: string;
  title: string;
  description: string;
};

export type LocationInfo = {
  label: string;
  address: string;
  city: string;
  mapsUrl: string | null;
};

export type AccommodationCard = {
  name: string;
  subtitle: string;
  imageUrl: string | null;
  bookingUrl: string | null;
};

export type FaqItem = {
  question: string;
  answer: string;
};

/** Section keys that can be reordered (excludes navbar which is always first) */
export type OrderableSectionKey = 'header' | 'programme' | 'locations' | 'themeSection' | 'gift' | 'accommodation' | 'faq' | 'footer';

/** Default display order for sections */
export const DEFAULT_SECTION_ORDER: OrderableSectionKey[] = [
  'header', 'programme', 'locations', 'themeSection', 'gift', 'accommodation', 'faq', 'footer',
];

export type WeddingSiteStructure = {
  /** Display order of sections (navbar is always first and not included here) */
  sectionOrder?: OrderableSectionKey[];
  // Navbar
  navbar: {
    enabled: boolean;
    logoText: string;
  };
  // Header / Hero section
  header: {
    enabled: boolean;
    title: string;
    subtitle: string;
    rsvpDeadline: string;
    rsvpButtonText: string;
    coverImage: string | null;
    coverImageHeight: number;
    coverImagePosition: string;
  };
  // Programme / Timeline section
  programme: {
    enabled: boolean;
    tagline: string;
    title: string;
    buttonText: string;
    events: TimelineEvent[];
  };
  // Locations section
  locations: {
    enabled: boolean;
    tagline: string;
    title: string;
    ceremony: LocationInfo;
    reception: LocationInfo;
  };
  // Theme/Colors section
  themeSection: {
    enabled: boolean;
    tagline: string;
    title: string;
    description: string;
  };
  // Gift / Cagnotte section
  gift: {
    enabled: boolean;
    tagline: string;
    title: string;
    description: string;
    buttonText: string;
    imageUrl: string | null;
  };
  // Accommodation section
  accommodation: {
    enabled: boolean;
    tagline: string;
    title: string;
    description: string;
    cards: AccommodationCard[];
  };
  // FAQ section
  faq: {
    enabled: boolean;
    tagline: string;
    title: string;
    description: string;
    items: FaqItem[];
  };
  // Footer
  footer: {
    enabled: boolean;
    text: string;
  };
};

export const weddingSites = pgTable("wedding_sites", {
  id: uuid("id").defaultRandom().primaryKey(),
  weddingId: integer("wedding_id")
    .references(() => weddings.id)
    .notNull()
    .unique(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  isPublished: boolean("is_published").default(false).notNull(),
  password: varchar("password", { length: 255 }),
  theme: varchar("theme", { length: 50 }).default("elegant").notNull(),
  titleFont: varchar("title_font", { length: 100 }),
  textFont: varchar("text_font", { length: 100 }),
  backgroundColor: varchar("background_color", { length: 20 }),
  textColor: varchar("text_color", { length: 20 }),
  accentColor: varchar("accent_color", { length: 20 }),
  coverImage: text("cover_image").default("https://cataas.com/cat"),
  siteStructure: jsonb("site_structure").$type<WeddingSiteStructure>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export const weddingSitesRelations = relations(weddingSites, ({ one }) => ({
  wedding: one(weddings, {
    fields: [weddingSites.weddingId],
    references: [weddings.id],
  }),
}));

export type WeddingSite = typeof weddingSites.$inferSelect;
export type NewWeddingSite = typeof weddingSites.$inferInsert;
