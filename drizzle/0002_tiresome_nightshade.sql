ALTER TABLE "payments" ALTER COLUMN "provider" SET DEFAULT 'seb';--> statement-breakpoint
ALTER TABLE "members" ADD COLUMN "publicity_mode" text DEFAULT 'cenzet' NOT NULL;