CREATE TYPE "public"."legal_page_slug" AS ENUM('mentions_legales', 'cgu', 'cgv', 'privacy_policy');--> statement-breakpoint
CREATE TABLE "legal_pages" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" "legal_page_slug" NOT NULL,
	"locale" varchar(5) NOT NULL,
	"title" varchar(255) NOT NULL,
	"content" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "legal_pages_slug_locale_unique" UNIQUE("slug","locale")
);
