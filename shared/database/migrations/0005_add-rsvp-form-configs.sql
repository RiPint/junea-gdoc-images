CREATE TABLE "rsvp_form_configs" (
	"id" serial PRIMARY KEY NOT NULL,
	"wedding_id" integer NOT NULL,
	"theme" varchar(50) DEFAULT 'elegant' NOT NULL,
	"cover_image" text,
	"title" varchar(255) NOT NULL,
	"subtitle" varchar(255) NOT NULL,
	"questions" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "rsvp_form_configs_wedding_id_unique" UNIQUE("wedding_id")
);
--> statement-breakpoint
ALTER TABLE "rsvp_form_configs" ADD CONSTRAINT "rsvp_form_configs_wedding_id_weddings_id_fk" FOREIGN KEY ("wedding_id") REFERENCES "public"."weddings"("id") ON DELETE no action ON UPDATE no action;