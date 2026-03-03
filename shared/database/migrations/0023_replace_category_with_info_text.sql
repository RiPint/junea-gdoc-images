ALTER TABLE "guests" ADD COLUMN "info_text" varchar(255);--> statement-breakpoint
ALTER TABLE "guests" DROP CONSTRAINT "guests_category_id_categories_id_fk";--> statement-breakpoint
ALTER TABLE "guests" DROP COLUMN "category_id";
