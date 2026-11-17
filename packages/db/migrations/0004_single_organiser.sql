ALTER TABLE "plans" DROP CONSTRAINT "plans_organiser_participant_id_participants_id_fk";
--> statement-breakpoint
ALTER TABLE "plans" DROP COLUMN "organiser_participant_id";