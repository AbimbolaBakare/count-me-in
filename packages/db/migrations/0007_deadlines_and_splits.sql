CREATE TABLE "shares" (
	"plan_id" uuid NOT NULL,
	"participant_id" uuid NOT NULL,
	"amount_minor" bigint NOT NULL,
	"paid_at" timestamp with time zone,
	CONSTRAINT "shares_plan_id_participant_id_pk" PRIMARY KEY("plan_id","participant_id"),
	CONSTRAINT "shares_amount_check" CHECK ("shares"."amount_minor" >= 0)
);
--> statement-breakpoint
ALTER TABLE "shares" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "plans" ADD COLUMN "answers_close_on" date;--> statement-breakpoint
ALTER TABLE "plans" ADD COLUMN "split_collector_id" uuid;--> statement-breakpoint
ALTER TABLE "shares" ADD CONSTRAINT "shares_plan_id_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shares" ADD CONSTRAINT "shares_participant_id_participants_id_fk" FOREIGN KEY ("participant_id") REFERENCES "public"."participants"("id") ON DELETE cascade ON UPDATE no action;