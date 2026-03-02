ALTER TABLE "weddings" ADD COLUMN "setup_completed" boolean DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE "weddings" SET "setup_completed" = true WHERE "deleted_at" IS NULL;