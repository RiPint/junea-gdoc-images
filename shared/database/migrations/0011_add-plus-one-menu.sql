-- Add plus one menu reference to guests
ALTER TABLE "guests" ADD COLUMN IF NOT EXISTS "plus_one_menu_id" integer REFERENCES "menus"("id");
