import {
  phaseActivityCountsSchema,
  phaseActivityPageSchema,
  upcomingDaysOf,
  upcomingDaysSchema,
  upcomingStepsOf,
} from "@appligator/shared";
import { and, count, desc, eq, sql } from "drizzle-orm";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import type { Database } from "../db/database.ts";
import { activities, applications, jobs } from "../db/schema.ts";
import { idParamsSchema } from "./idParams.ts";
import { notFoundSchema } from "./notFound.ts";
import {
  cursorPartsSchema,
  cursorTimestamp,
  cursorTimestampSchema,
  encodeCursor,
  pageQuerySchema,
} from "./pagination.ts";
import { requireOwnPhase } from "./phaseAccess.ts";

const timeZoneSchema = z.string().refine((timeZone) => {
  try {
    return Boolean(new Intl.DateTimeFormat("en", { timeZone }));
  } catch {
    return false;
  }
});

const activityCursorSchema = cursorPartsSchema
  .pipe(z.tuple([cursorTimestampSchema, cursorTimestampSchema, z.uuid()]))
  .transform(([occurredAt, createdAt, id]) => ({ occurredAt, createdAt, id }));

const activityPageQuerySchema = pageQuerySchema.extend({ cursor: activityCursorSchema.optional() });

const upcomingQuerySchema = z.object({
  timeZone: timeZoneSchema,
  date: z.iso.date().optional(),
  limit: pageQuerySchema.shape.limit,
  cursor: z
    .base64url()
    .transform((cursor) => Buffer.from(cursor, "base64url").toString())
    .optional(),
});

const activityColumns = {
  id: activities.id,
  type: activities.type,
  occurredAt: activities.occurredAt,
  appointmentAt: activities.appointmentAt,
  dueDate: activities.dueDate,
  responseDeadline: activities.responseDeadline,
  application: {
    id: applications.id,
    company: applications.company,
    position: applications.position,
  },
};

// Activities of the same minute are common, so the order they were added in decides between them.
const latestFirst = [desc(activities.occurredAt), desc(activities.createdAt), desc(activities.id)];

function afterActivity(cursor: z.infer<typeof activityCursorSchema> | undefined) {
  if (!cursor) return undefined;
  return sql`(${activities.occurredAt}, ${activities.createdAt}, ${activities.id}) < (${cursor.occurredAt}::timestamptz, ${cursor.createdAt}::timestamptz, ${cursor.id}::uuid)`;
}

function toPhaseActivity<Row extends { occurredAt: Date; appointmentAt: Date | null }>({
  occurredAt,
  appointmentAt,
  ...activity
}: Row) {
  return {
    ...activity,
    occurredAt: occurredAt.toISOString(),
    appointmentAt: appointmentAt?.toISOString() ?? null,
  };
}

async function loadUpcomingSteps(db: Database, phaseId: string, timeZone: string) {
  const rows = await db
    .select(activityColumns)
    .from(activities)
    .innerJoin(applications, eq(applications.id, activities.applicationId))
    .innerJoin(jobs, eq(jobs.id, applications.jobId))
    .where(eq(jobs.phaseId, phaseId))
    .orderBy(...latestFirst);
  return upcomingStepsOf(rows.map(toPhaseActivity), timeZone);
}

export const phaseActivityRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/phases/:id/activities",
    {
      schema: {
        params: idParamsSchema,
        querystring: activityPageQuerySchema,
        response: { 200: phaseActivityPageSchema, 404: notFoundSchema },
      },
      preHandler: requireOwnPhase,
    },
    async (request) => {
      const { limit, cursor } = request.query;
      const rows = await app.db
        .select({
          ...activityColumns,
          cursorOccurredAt: cursorTimestamp(activities.occurredAt),
          cursorCreatedAt: cursorTimestamp(activities.createdAt),
        })
        .from(activities)
        .innerJoin(applications, eq(applications.id, activities.applicationId))
        .innerJoin(jobs, eq(jobs.id, applications.jobId))
        .where(and(eq(jobs.phaseId, request.params.id), afterActivity(cursor)))
        .orderBy(...latestFirst)
        .limit(limit + 1);

      const pageRows = rows.slice(0, limit);
      const lastRow = pageRows.at(-1);
      return {
        items: pageRows.map(toPhaseActivity),
        nextCursor:
          rows.length > limit && lastRow
            ? encodeCursor([lastRow.cursorOccurredAt, lastRow.cursorCreatedAt, lastRow.id])
            : null,
      };
    },
  );

  app.get(
    "/phases/:id/activity-counts",
    {
      schema: {
        params: idParamsSchema,
        response: { 200: phaseActivityCountsSchema, 404: notFoundSchema },
      },
      preHandler: requireOwnPhase,
    },
    async (request) => {
      const { id } = request.params;
      const [row] = await app.db
        .select({ past: count() })
        .from(activities)
        .innerJoin(applications, eq(applications.id, activities.applicationId))
        .innerJoin(jobs, eq(jobs.id, applications.jobId))
        .where(eq(jobs.phaseId, id));
      const upcoming = await loadUpcomingSteps(app.db, id, "UTC");
      return { upcoming: upcoming.length, past: row!.past };
    },
  );

  app.get(
    "/phases/:id/upcoming-activities",
    {
      schema: {
        params: idParamsSchema,
        querystring: upcomingQuerySchema,
        response: { 200: phaseActivityPageSchema, 404: notFoundSchema },
      },
      preHandler: requireOwnPhase,
    },
    async (request) => {
      const { timeZone, date, limit, cursor } = request.query;
      const steps = await loadUpcomingSteps(app.db, request.params.id, timeZone);
      const remaining = steps.filter(
        ({ dueDate, sortKey }) => (!date || dueDate === date) && (!cursor || sortKey > cursor),
      );
      const page = remaining.slice(0, limit);
      return {
        items: page.map(({ activity }) => activity),
        nextCursor:
          remaining.length > limit ? Buffer.from(page.at(-1)!.sortKey).toString("base64url") : null,
      };
    },
  );

  app.get(
    "/phases/:id/upcoming-days",
    {
      schema: {
        params: idParamsSchema,
        querystring: z.object({ timeZone: timeZoneSchema }),
        response: { 200: upcomingDaysSchema, 404: notFoundSchema },
      },
      preHandler: requireOwnPhase,
    },
    async (request) => {
      const { timeZone } = request.query;
      const steps = await loadUpcomingSteps(app.db, request.params.id, timeZone);
      return upcomingDaysOf(steps, timeZone);
    },
  );
};
