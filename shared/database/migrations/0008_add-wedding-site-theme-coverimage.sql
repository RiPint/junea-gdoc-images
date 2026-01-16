ALTER TABLE "wedding_sites" ALTER COLUMN "private" SET DEFAULT true;--> statement-breakpoint
ALTER TABLE "wedding_sites" ADD COLUMN "theme" varchar(50) DEFAULT 'elegant' NOT NULL;--> statement-breakpoint
ALTER TABLE "wedding_sites" ADD COLUMN "cover_image" text DEFAULT 'https://cataas.com/cat';