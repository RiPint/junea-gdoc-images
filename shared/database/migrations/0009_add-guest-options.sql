-- Add guest options to RSVP form configs
ALTER TABLE "rsvp_form_configs" ADD COLUMN IF NOT EXISTS "allow_plus_one" boolean DEFAULT true NOT NULL;
ALTER TABLE "rsvp_form_configs" ADD COLUMN IF NOT EXISTS "allow_children" boolean DEFAULT true NOT NULL;

-- Add parent-child relationship fields to guests
ALTER TABLE "guests" ADD COLUMN IF NOT EXISTS "parent_guest_id" integer;
ALTER TABLE "guests" ADD COLUMN IF NOT EXISTS "is_child" boolean DEFAULT false NOT NULL;
