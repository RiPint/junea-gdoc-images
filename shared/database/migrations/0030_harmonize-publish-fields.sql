-- Harmonize publish field naming across RSVP, Wedding Sites, and Cagnotte
-- All three now use `is_published` boolean (default false)

-- RSVP: rename is_public → is_published (same polarity, just rename)
ALTER TABLE "rsvp_form_configs" RENAME COLUMN "is_public" TO "is_published";

-- Wedding Sites: rename private → is_published (inverted polarity)
-- Step 1: Add the new column
ALTER TABLE "wedding_sites" ADD COLUMN "is_published" boolean DEFAULT false NOT NULL;
-- Step 2: Migrate data (private=true means NOT published, private=false means published)
UPDATE "wedding_sites" SET "is_published" = NOT "private";
-- Step 3: Drop the old column
ALTER TABLE "wedding_sites" DROP COLUMN "private";
