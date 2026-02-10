-- Add cagnotte columns to pots table
ALTER TABLE "pots" ADD COLUMN "mode" varchar(20) DEFAULT 'free' NOT NULL;
ALTER TABLE "pots" ADD COLUMN "theme" varchar(50) DEFAULT 'elegant' NOT NULL;
ALTER TABLE "pots" ADD COLUMN "cover_image" text;
ALTER TABLE "pots" ADD COLUMN "is_published" boolean DEFAULT false NOT NULL;
ALTER TABLE "pots" ADD COLUMN "wha_account_id" varchar(255);
ALTER TABLE "pots" ADD COLUMN "wha_wallet_id" varchar(255);
ALTER TABLE "pots" ADD COLUMN "wha_bank_account_id" varchar(255);
ALTER TABLE "pots" ADD COLUMN "kyc_status" varchar(50);

-- Create pot_items table
CREATE TABLE IF NOT EXISTS "pot_items" (
  "id" serial PRIMARY KEY NOT NULL,
  "pot_id" integer NOT NULL REFERENCES "pots"("id"),
  "title" text NOT NULL,
  "description" text,
  "target_amount" double precision NOT NULL,
  "image_url" text,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL,
  "deleted_at" timestamp
);

-- Create pot_contributions table
CREATE TABLE IF NOT EXISTS "pot_contributions" (
  "id" serial PRIMARY KEY NOT NULL,
  "pot_id" integer NOT NULL REFERENCES "pots"("id"),
  "pot_item_id" integer REFERENCES "pot_items"("id"),
  "contributor_name" varchar(255) NOT NULL,
  "contributor_email" varchar(255) NOT NULL,
  "amount" double precision NOT NULL,
  "message" text,
  "wha_transaction_id" varchar(255),
  "payment_status" varchar(50) DEFAULT 'pending' NOT NULL,
  "paid_at" timestamp,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
