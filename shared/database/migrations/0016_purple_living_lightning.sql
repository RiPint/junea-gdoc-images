CREATE TYPE "public"."wedding_status" AS ENUM('active', 'suspended');--> statement-breakpoint
ALTER TABLE "weddings" ADD COLUMN "status" "wedding_status" DEFAULT 'active' NOT NULL;