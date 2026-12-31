import {
  activePhaseExistsSchema,
  applicationPathOf,
  type PhaseFlow,
  pendingApplicationStatuses,
  phaseCompletedSchema,
  phaseActivityListSchema,
  phaseCreateSchema,
  phaseFlowSchema,
  phaseInputSchema,
  phaseListSchema,
  phaseSchema,
} from "@appligator/shared";
import { and, count, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import type { Database } from "../db/database.ts";
import { activities, applications, jobs, mailMessages, phases } from "../db/schema.ts";
import { idParamsSchema } from "./idParams.ts";
import { notFoundSchema } from "./notFound.ts";
import { findActivePhaseId } from "./phaseAccess.ts";

async function endPendingApplications(tx: Database, phaseId: string, completedAt: Date) {
  const pending = await tx
    .select({ id: applications.id })
    .from(applications)
    .innerJoin(jobs, eq(jobs.id, applications.jobId))
    .where(
      and(eq(jobs.phaseId, phaseId), inArray(applications.status, [...pendingApplicationStatuses])),
    );
  if (pending.length === 0) return;

  const ids = pending.map(({ id }) => id);
  await tx.insert(activities).values(
    ids.map((applicationId) => ({
      applicationId,
      type: "noResponse" as const,
      occurredAt: completedAt,
      automatic: true,
    })),
  );
  // Viewed as well, because the user caused these activities and needs no pointer to them.
  await tx
    .update(applications)
    .set({ status: "noResponse", viewedAt: sql`now()` })
    .where(inArray(applications.id, ids));
}

async function discardSuggestions(tx: Database, userId: string, phaseId: string) {
  const applicationIds = tx
    .select({ id: sql`${applications.id}::text` })
    .from(applications)
    .innerJoin(jobs, eq(jobs.id, applications.jobId))
    .where(eq(jobs.phaseId, phaseId));
  await tx
    .update(mailMessages)
    .set({ suggestion: null })
    .where(
      and(
        eq(mailMessages.userId, userId),
        inArray(sql`${mailMessages.suggestion}->>'applicationId'`, applicationIds),
      ),
    );
}

async function completePhase(tx: Database, userId: string, phaseId: string) {
  const [phase] = await tx
    .update(phases)
    .set({ completedAt: sql`now()` })
    .where(and(eq(phases.id, phaseId), eq(phases.userId, userId), isNull(phases.completedAt)))
    .returning();
  if (!phase?.completedAt) return false;

  await endPendingApplications(tx, phase.id, phase.completedAt);
  await discardSuggestions(tx, userId, phase.id);
  return true;
}

async function loadFlow(db: Database, phaseId: string): Promise<PhaseFlow> {
  const rows = await db
    .select({ id: applications.id, status: applications.status, type: activities.type })
    .from(applications)
    .innerJoin(jobs, eq(jobs.id, applications.jobId))
    .leftJoin(activities, eq(activities.applicationId, applications.id))
    .where(eq(jobs.phaseId, phaseId));

  const flow = new Map<string, PhaseFlow[number]>();
  for (const activityRows of Map.groupBy(rows, ({ id }) => id).values()) {
    const types = activityRows.flatMap(({ type }) => type ?? []);
    const path = applicationPathOf(activityRows[0]!.status, types);
    const key = JSON.stringify(path);
    flow.set(key, { ...path, count: (flow.get(key)?.count ?? 0) + 1 });
  }
  return [...flow.values()];
}

async function loadActivities(db: Database, phaseId: string) {
  const rows = await db
    .select({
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
    })
    .from(activities)
    .innerJoin(applications, eq(applications.id, activities.applicationId))
    .innerJoin(jobs, eq(jobs.id, applications.jobId))
    .where(eq(jobs.phaseId, phaseId))
    .orderBy(desc(activities.occurredAt), desc(activities.createdAt));

  return rows.map(({ occurredAt, appointmentAt, ...activity }) => ({
    ...activity,
    occurredAt: occurredAt.toISOString(),
    appointmentAt: appointmentAt?.toISOString() ?? null,
  }));
}

export const phaseRoutes: FastifyPluginAsyncZod = async (app) => {
  const ownPhase = (id: string, userId: string) =>
    and(eq(phases.id, id), eq(phases.userId, userId));

  async function isOwnPhase(id: string, userId: string) {
    const [phase] = await app.db.select({ id: phases.id }).from(phases).where(ownPhase(id, userId));
    return phase !== undefined;
  }

  async function listPhases(userId: string, id?: string) {
    const rows = await app.db
      .select({
        id: phases.id,
        name: phases.name,
        startedAt: phases.startedAt,
        completedAt: phases.completedAt,
        jobCount: count(jobs.id),
        applicationCount: count(applications.id),
        pendingApplicationCount: sql<number>`count(*) filter (where ${inArray(applications.status, [
          ...pendingApplicationStatuses,
        ])})`.mapWith(Number),
      })
      .from(phases)
      .leftJoin(jobs, eq(jobs.phaseId, phases.id))
      .leftJoin(applications, eq(applications.jobId, jobs.id))
      .where(id ? ownPhase(id, userId) : eq(phases.userId, userId))
      .groupBy(phases.id)
      .orderBy(desc(phases.startedAt), desc(phases.id));

    return rows.map(({ startedAt, completedAt, ...row }) => ({
      ...row,
      startedAt: startedAt.toISOString(),
      completedAt: completedAt?.toISOString() ?? null,
    }));
  }

  app.get("/phases", { schema: { response: { 200: phaseListSchema } } }, (request) =>
    listPhases(request.userId),
  );

  app.get(
    "/phases/:id/flow",
    {
      schema: {
        params: idParamsSchema,
        response: { 200: phaseFlowSchema, 404: notFoundSchema },
      },
    },
    async (request, reply) => {
      const { id } = request.params;
      if (!(await isOwnPhase(id, request.userId))) {
        return reply.code(404).send({ error: "Not Found" });
      }
      return loadFlow(app.db, id);
    },
  );

  app.get(
    "/phases/:id/activities",
    {
      schema: {
        params: idParamsSchema,
        response: { 200: phaseActivityListSchema, 404: notFoundSchema },
      },
    },
    async (request, reply) => {
      const { id } = request.params;
      if (!(await isOwnPhase(id, request.userId))) {
        return reply.code(404).send({ error: "Not Found" });
      }
      return loadActivities(app.db, id);
    },
  );

  app.post(
    "/phases",
    {
      schema: {
        body: phaseCreateSchema,
        response: { 201: phaseSchema, 409: activePhaseExistsSchema },
      },
    },
    async (request, reply) => {
      const { userId } = request;
      const { name, completeActive } = request.body;
      const created = await app.db.transaction(async (tx) => {
        const activePhaseId = await findActivePhaseId(tx, userId);
        if (activePhaseId && completeActive) await completePhase(tx, userId, activePhaseId);

        const [row] = await tx
          .insert(phases)
          .values({ userId, name })
          .onConflictDoNothing()
          .returning({ id: phases.id });
        return row;
      });
      if (!created) return reply.code(409).send({ error: "activePhaseExists" });

      const [phase] = await listPhases(userId, created.id);
      return reply.code(201).send(phase!);
    },
  );

  app.put(
    "/phases/:id",
    {
      schema: {
        params: idParamsSchema,
        body: phaseInputSchema,
        response: { 200: phaseSchema, 404: notFoundSchema, 409: phaseCompletedSchema },
      },
    },
    async (request, reply) => {
      const { id } = request.params;
      const [updated] = await app.db
        .update(phases)
        .set(request.body)
        .where(and(ownPhase(id, request.userId), isNull(phases.completedAt)))
        .returning({ id: phases.id });

      const [phase] = await listPhases(request.userId, id);
      if (!phase) return reply.code(404).send({ error: "Not Found" });
      if (!updated) return reply.code(409).send({ error: "phaseCompleted" });
      return phase;
    },
  );

  app.post(
    "/phases/:id/completion",
    {
      schema: {
        params: idParamsSchema,
        response: { 200: phaseSchema, 404: notFoundSchema, 409: phaseCompletedSchema },
      },
    },
    async (request, reply) => {
      const { id } = request.params;
      const completed = await app.db.transaction((tx) => completePhase(tx, request.userId, id));

      const [phase] = await listPhases(request.userId, id);
      if (!phase) return reply.code(404).send({ error: "Not Found" });
      if (!completed) return reply.code(409).send({ error: "phaseCompleted" });
      return phase;
    },
  );
};
