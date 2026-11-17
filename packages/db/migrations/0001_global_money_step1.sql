ALTER TABLE "constraints" DROP CONSTRAINT "constraints_budget_check";--> statement-breakpoint
ALTER TABLE "expenses" DROP CONSTRAINT "expenses_amount_check";--> statement-breakpoint
ALTER TABLE "expenses" ALTER COLUMN "amount_kobo" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "constraints" ADD COLUMN "budget_minor" bigint;--> statement-breakpoint
ALTER TABLE "expenses" ADD COLUMN "amount_minor" bigint;--> statement-breakpoint
ALTER TABLE "itinerary_items" ADD COLUMN "cost_minor" bigint;--> statement-breakpoint
ALTER TABLE "options" ADD COLUMN "cost_per_person_minor" bigint;--> statement-breakpoint

ALTER TABLE "plans" ADD COLUMN "currency" text NOT NULL DEFAULT 'NGN';--> statement-breakpoint
ALTER TABLE "plans" ADD COLUMN "time_zone" text NOT NULL DEFAULT 'Africa/Lagos';--> statement-breakpoint
ALTER TABLE "plans" ALTER COLUMN "currency" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "plans" ALTER COLUMN "time_zone" DROP DEFAULT;--> statement-breakpoint
UPDATE "constraints" SET "budget_minor" = "budget_kobo";--> statement-breakpoint
UPDATE "expenses" SET "amount_minor" = "amount_kobo";--> statement-breakpoint
UPDATE "itinerary_items" SET "cost_minor" = "cost_kobo";--> statement-breakpoint
UPDATE "options" SET "cost_per_person_minor" = "cost_per_person_kobo";--> statement-breakpoint
ALTER TABLE "expenses" ALTER COLUMN "amount_minor" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "constraints" ADD CONSTRAINT "constraints_budget_check" CHECK ("constraints"."budget_minor" IS NULL OR "constraints"."budget_minor" >= 0);--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_amount_check" CHECK ("expenses"."amount_minor" >= 0);
