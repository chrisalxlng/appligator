import {
  noActivePhaseSchema,
  phaseCompletedSchema,
  pinInputSchema,
  jobInputSchema,
  jobListPageSchema,
  jobSchema,
  jobStatusCountsSchema,
  jobStatuses,
  type Job,
  type JobStatus,
} from "@appligator/shared";
import { and, count, eq, isNotNull, isNull, sql } from "drizzle-orm";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { applications, jobs } from "../db/schema.ts";
import { idParamsSchema } from "./idParams.ts";
import { notFoundSchema } from "./notFound.ts";
import { findActivePhaseId, inPhase, requireActivePhaseOfJob } from "./phaseAccess.ts";
import { phaseQuerySchema } from "./phaseQuery.ts";
import { matchesSearch } from "./search.ts";
import { afterCursor, cursorTimestamp, pageOrder, pageQuerySchema, toPage } from "./pagination.ts";
import { fromSalaryColumns, toSalaryColumns } from "./salaryColumns.ts";
import { sortByStatus } from "./statusCounts.ts";

type JobRow = typeof jobs.$inferSelect;
type JobApplication = NonNullable<Job["application"]>;

const jobListQuerySchema = pageQuerySchema.extend({
  ...phaseQuerySchema.shape,
  status: z.enum(jobStatuses).optional(),
  search: z.string().trim().max(200).optional(),
});

const notEditableSchema = z.object({ error: z.enum(["applied", "phaseCompleted"]) });

const jobStatus = sql<JobStatus>`case when ${applications.id} is null then 'open' else 'applied' end`;

function hasStatus(status: JobStatus) {
  return status === "applied" ? isNotNull(applications.id) : isNull(applications.id);
}

export function toJob(
  { userId: _userId, viewedAt, createdAt, updatedAt, ...row }: JobRow,
  application: JobApplication | null,
) {
  return {
    ...fromSalaryColumns(row),
    status: application ? ("applied" as const) : ("open" as const),
    isNew: viewedAt === null,
    application,
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
  };
}

export const jobRoutes: FastifyPluginAsyncZod = async (app) => {
  const ownJob = (id: string, userId: string) => and(eq(jobs.id, id), eq(jobs.userId, userId));

  async function findJob(id: string, userId: string) {
    const [result] = await app.db
      .select({
        job: jobs,
        application: {
          id: applications.id,
          position: applications.position,
          status: applications.status,
        },
      })
      .from(jobs)
      .leftJoin(applications, eq(applications.jobId, jobs.id))
      .where(ownJob(id, userId));
    return result;
  }

  app.get(
    "/jobs",
    { schema: { querystring: jobListQuerySchema, response: { 200: jobListPageSchema } } },
    async (request) => {
      const { limit, cursor, phaseId, status, search } = request.query;
      const rows = await app.db
        .select({
          id: jobs.id,
          company: jobs.company,
          position: jobs.position,
          status: jobStatus,
          isNew: sql<boolean>`${jobs.viewedAt} is null`,
          pinned: jobs.pinned,
          createdAt: jobs.createdAt,
          cursorCreatedAt: cursorTimestamp(jobs.createdAt),
        })
        .from(jobs)
        .leftJoin(applications, eq(applications.jobId, jobs.id))
        .where(
          and(
            eq(jobs.userId, request.userId),
            inPhase(app.db, request.userId, phaseId),
            status && hasStatus(status),
            search ? matchesSearch(search, [jobs.company, jobs.position]) : undefined,
            afterCursor(jobs, cursor),
          ),
        )
        .orderBy(...pageOrder(jobs))
        .limit(limit + 1);

      return toPage(rows, limit);
    },
  );

  app.get(
    "/jobs/status-counts",
    {
      schema: { querystring: phaseQuerySchema, response: { 200: jobStatusCountsSchema } },
    },
    async (request) => {
      const rows = await app.db
        .select({ status: jobStatus, count: count() })
        .from(jobs)
        .leftJoin(applications, eq(applications.jobId, jobs.id))
        .where(
          and(
            eq(jobs.userId, request.userId),
            inPhase(app.db, request.userId, request.query.phaseId),
          ),
        )
        .groupBy(jobStatus);

      return sortByStatus(rows, jobStatuses);
    },
  );

  app.get(
    "/jobs/:id",
    { schema: { params: idParamsSchema, response: { 200: jobSchema, 404: notFoundSchema } } },
    async (request, reply) => {
      const result = await findJob(request.params.id, request.userId);

      if (!result) return reply.code(404).send({ error: "Not Found" });
      return toJob(result.job, result.application);
    },
  );

  app.post(
    "/jobs",
    {
      config: { createsInDemo: "jobs" },
      schema: { body: jobInputSchema, response: { 201: jobSchema, 409: noActivePhaseSchema } },
    },
    async (request, reply) => {
      const { userId } = request;
      const phaseId = await findActivePhaseId(app.db, userId);
      if (!phaseId) return reply.code(409).send({ error: "noActivePhase" });

      const [row] = await app.db
        .insert(jobs)
        .values({ ...toSalaryColumns(request.body), userId, phaseId, viewedAt: new Date() })
        .returning();

      return reply.code(201).send(toJob(row!, null));
    },
  );

  app.post(
    "/jobs/:id/view",
    { schema: { params: idParamsSchema, response: { 204: z.null(), 404: notFoundSchema } } },
    async (request, reply) => {
      const [row] = await app.db
        .update(jobs)
        .set({ viewedAt: sql`coalesce(${jobs.viewedAt}, now())` })
        .where(ownJob(request.params.id, request.userId))
        .returning({ id: jobs.id });

      if (!row) return reply.code(404).send({ error: "Not Found" });
      return reply.code(204).send(null);
    },
  );

  app.put(
    "/jobs/:id/pin",
    {
      preHandler: requireActivePhaseOfJob,
      schema: {
        params: idParamsSchema,
        body: pinInputSchema,
        response: { 204: z.null(), 404: notFoundSchema, 409: phaseCompletedSchema },
      },
    },
    async (request, reply) => {
      const [row] = await app.db
        .update(jobs)
        .set({ pinned: request.body.pinned })
        .where(ownJob(request.params.id, request.userId))
        .returning({ id: jobs.id });

      if (!row) return reply.code(404).send({ error: "Not Found" });
      return reply.code(204).send(null);
    },
  );

  app.put(
    "/jobs/:id",
    {
      preHandler: requireActivePhaseOfJob,
      schema: {
        params: idParamsSchema,
        body: jobInputSchema,
        response: { 200: jobSchema, 404: notFoundSchema, 409: notEditableSchema },
      },
    },
    async (request, reply) => {
      const existing = await findJob(request.params.id, request.userId);
      if (!existing) return reply.code(404).send({ error: "Not Found" });
      if (existing.application) return reply.code(409).send({ error: "applied" });

      const [row] = await app.db
        .update(jobs)
        .set({ ...toSalaryColumns(request.body), updatedAt: new Date() })
        .where(ownJob(request.params.id, request.userId))
        .returning();

      return toJob(row!, null);
    },
  );

  app.delete(
    "/jobs/:id",
    {
      preHandler: requireActivePhaseOfJob,
      schema: {
        params: idParamsSchema,
        response: { 204: z.null(), 404: notFoundSchema, 409: notEditableSchema },
      },
    },
    async (request, reply) => {
      const existing = await findJob(request.params.id, request.userId);
      if (!existing) return reply.code(404).send({ error: "Not Found" });
      if (existing.application) return reply.code(409).send({ error: "applied" });

      await app.db.delete(jobs).where(ownJob(request.params.id, request.userId));
      return reply.code(204).send(null);
    },
  );
};
