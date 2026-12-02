ALTER TABLE "registrations" ADD COLUMN "ticket_token" text;--> statement-breakpoint
ALTER TABLE "registrations" ADD COLUMN "checked_in_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "registrations" ADD CONSTRAINT "registrations_ticket_token_unique" UNIQUE("ticket_token");