CREATE TYPE "public"."vendor_category" AS ENUM('traiteur', 'photographe', 'videaste', 'dj', 'fleuriste', 'lieu', 'decoration', 'wedding_planner', 'patissier', 'coiffure_maquillage', 'animation', 'transport', 'papeterie', 'officiant', 'autre');--> statement-breakpoint
CREATE TABLE "vendors" (
	"id" serial PRIMARY KEY NOT NULL,
	"wedding_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"category" "vendor_category" NOT NULL,
	"contact" varchar(255),
	"email" varchar(255),
	"phone" varchar(50),
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "budget_items" ADD COLUMN "vendor_id" integer;--> statement-breakpoint
ALTER TABLE "vendors" ADD CONSTRAINT "vendors_wedding_id_weddings_id_fk" FOREIGN KEY ("wedding_id") REFERENCES "public"."weddings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget_items" ADD CONSTRAINT "budget_items_vendor_id_vendors_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."vendors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget_items" DROP COLUMN "vendor";