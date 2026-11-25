ALTER TABLE "plans" ADD COLUMN "locked_date" date;--> statement-breakpoint
ALTER TABLE "plans" ADD COLUMN "locked_time" text;--> statement-breakpoint
ALTER TABLE "plans" ADD COLUMN "locked_option_id" uuid;--> statement-breakpoint
ALTER TABLE "plans" ADD COLUMN "locked_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "plans" ADD CONSTRAINT "plans_locked_check" CHECK (("plans"."status" = 'locked') = ("plans"."locked_date" IS NOT NULL));