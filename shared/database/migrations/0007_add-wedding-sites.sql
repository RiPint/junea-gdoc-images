CREATE TABLE "wedding_sites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"wedding_id" integer NOT NULL,
	"slug" varchar(255) NOT NULL,
	"private" boolean DEFAULT false NOT NULL,
	"site_structure" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "wedding_sites_wedding_id_unique" UNIQUE("wedding_id"),
	CONSTRAINT "wedding_sites_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "wedding_sites" ADD CONSTRAINT "wedding_sites_wedding_id_weddings_id_fk" FOREIGN KEY ("wedding_id") REFERENCES "public"."weddings"("id") ON DELETE no action ON UPDATE no action;