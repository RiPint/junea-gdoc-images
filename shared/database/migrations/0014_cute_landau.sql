CREATE TABLE "pot_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"pot_id" integer NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"target_amount" double precision NOT NULL,
	"image_url" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "pot_contributions" (
	"id" serial PRIMARY KEY NOT NULL,
	"pot_id" integer NOT NULL,
	"pot_item_id" integer,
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
--> statement-breakpoint
ALTER TABLE "pots" ADD COLUMN "mode" varchar(20) DEFAULT 'free' NOT NULL;--> statement-breakpoint
ALTER TABLE "pots" ADD COLUMN "theme" varchar(50) DEFAULT 'elegant' NOT NULL;--> statement-breakpoint
ALTER TABLE "pots" ADD COLUMN "cover_image" text;--> statement-breakpoint
ALTER TABLE "pots" ADD COLUMN "is_published" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "pots" ADD COLUMN "wha_account_id" varchar(255);--> statement-breakpoint
ALTER TABLE "pots" ADD COLUMN "wha_wallet_id" varchar(255);--> statement-breakpoint
ALTER TABLE "pots" ADD COLUMN "wha_bank_account_id" varchar(255);--> statement-breakpoint
ALTER TABLE "pots" ADD COLUMN "kyc_status" varchar(50);--> statement-breakpoint
ALTER TABLE "pot_items" ADD CONSTRAINT "pot_items_pot_id_pots_id_fk" FOREIGN KEY ("pot_id") REFERENCES "public"."pots"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pot_contributions" ADD CONSTRAINT "pot_contributions_pot_id_pots_id_fk" FOREIGN KEY ("pot_id") REFERENCES "public"."pots"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pot_contributions" ADD CONSTRAINT "pot_contributions_pot_item_id_pot_items_id_fk" FOREIGN KEY ("pot_item_id") REFERENCES "public"."pot_items"("id") ON DELETE no action ON UPDATE no action;