CREATE TABLE "blocked_attempts" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"form" text NOT NULL,
	"reason" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rate_hits" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"bucket" text NOT NULL,
	"client" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "immersion_bookings" ADD COLUMN "client_hash" text;--> statement-breakpoint
CREATE INDEX "blocked_attempts_created_at_idx" ON "blocked_attempts" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "rate_hits_lookup_idx" ON "rate_hits" USING btree ("bucket","client","at");