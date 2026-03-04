CREATE TABLE "faq_published_content" (
	"id" serial PRIMARY KEY NOT NULL,
	"locale" varchar(5) NOT NULL,
	"items" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"published_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "faq_published_content_locale_unique" UNIQUE("locale")
);
