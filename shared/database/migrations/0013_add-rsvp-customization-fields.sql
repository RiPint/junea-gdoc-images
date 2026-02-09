ALTER TABLE "rsvp_form_configs" ADD COLUMN "individual_response" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "rsvp_form_configs" ADD COLUMN "password" varchar(255);--> statement-breakpoint
ALTER TABLE "rsvp_form_configs" ADD COLUMN "title_font" varchar(100);--> statement-breakpoint
ALTER TABLE "rsvp_form_configs" ADD COLUMN "background_color" varchar(20);--> statement-breakpoint
ALTER TABLE "rsvp_form_configs" ADD COLUMN "text_color" varchar(20);