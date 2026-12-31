ALTER TYPE "public"."activity_type" ADD VALUE 'noResponse' BEFORE 'applicationPaused';--> statement-breakpoint
ALTER TYPE "public"."application_status" ADD VALUE 'noResponse' BEFORE 'paused';--> statement-breakpoint
CREATE TABLE "phases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"name" text,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
DROP INDEX "jobs_user_id_pinned_created_at_id_index";--> statement-breakpoint
INSERT INTO "phases" ("user_id", "started_at")
SELECT "jobs"."user_id", least(min("jobs"."created_at"), min("activities"."occurred_at"))
FROM "jobs"
LEFT JOIN "applications" ON "applications"."job_id" = "jobs"."id"
LEFT JOIN "activities" ON "activities"."application_id" = "applications"."id"
GROUP BY "jobs"."user_id";--> statement-breakpoint
ALTER TABLE "jobs" ADD COLUMN "phase_id" uuid;--> statement-breakpoint
UPDATE "jobs" SET "phase_id" = "phases"."id" FROM "phases" WHERE "phases"."user_id" = "jobs"."user_id";--> statement-breakpoint
ALTER TABLE "jobs" ALTER COLUMN "phase_id" SET NOT NULL;--> statement-breakpoint
CREATE INDEX "phases_user_id_started_at_index" ON "phases" USING btree ("user_id","started_at" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "phases_one_active_per_user" ON "phases" USING btree ("user_id") WHERE "phases"."completed_at" is null;--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_phase_id_phases_id_fk" FOREIGN KEY ("phase_id") REFERENCES "public"."phases"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "jobs_phase_id_pinned_created_at_id_index" ON "jobs" USING btree ("phase_id","pinned" DESC NULLS LAST,"created_at" DESC NULLS LAST,"id" DESC NULLS LAST);