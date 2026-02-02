-- Add response mode and link to guest list options
ALTER TABLE "rsvp_form_configs" ADD COLUMN IF NOT EXISTS "response_mode" varchar(20) DEFAULT 'household' NOT NULL;
ALTER TABLE "rsvp_form_configs" ADD COLUMN IF NOT EXISTS "link_to_guest_list" boolean DEFAULT true NOT NULL;
