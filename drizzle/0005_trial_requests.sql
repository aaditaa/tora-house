CREATE TABLE "trial_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"full_name" text NOT NULL,
	"age_group" text NOT NULL,
	"phone" text NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"source" text,
	"utm" jsonb,
	"referrer" text
);
--> statement-breakpoint
CREATE UNIQUE INDEX "trial_requests_phone_idx" ON "trial_requests" USING btree ("phone");--> statement-breakpoint
CREATE INDEX "trial_requests_created_at_idx" ON "trial_requests" USING btree ("created_at" DESC NULLS LAST);