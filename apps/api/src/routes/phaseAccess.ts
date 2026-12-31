import { and, eq, inArray, isNull } from "drizzle-orm";
import type { FastifyReply, FastifyRequest } from "fastify";
import type { Database } from "../db/database.ts";
import { applications, jobs, phases } from "../db/schema.ts";

function selectActivePhase(db: Database, userId: string) {
  return db
    .select({ id: phases.id })
    .from(phases)
    .where(and(eq(phases.userId, userId), isNull(phases.completedAt)));
}

export async function findActivePhaseId(db: Database, userId: string) {
  const [phase] = await selectActivePhase(db, userId);
  return phase?.id;
}

export function ownPhase(id: string, userId: string) {
  return and(eq(phases.id, id), eq(phases.userId, userId));
}

export function inPhase(db: Database, userId: string, phaseId?: string) {
  return phaseId ? eq(jobs.phaseId, phaseId) : inArray(jobs.phaseId, selectActivePhase(db, userId));
}

export function inActivePhase(db: Database, userId: string) {
  return inPhase(db, userId);
}

export async function isInCompletedPhase(db: Database, applicationId: string, userId: string) {
  const [row] = await db
    .select({ completedAt: phases.completedAt })
    .from(applications)
    .innerJoin(jobs, eq(jobs.id, applications.jobId))
    .innerJoin(phases, eq(phases.id, jobs.phaseId))
    .where(and(eq(applications.id, applicationId), eq(applications.userId, userId)));
  return Boolean(row?.completedAt);
}

function rejectAsCompleted(reply: FastifyReply) {
  return reply.code(409).send({ error: "phaseCompleted" });
}

// Unknown ids pass, because the routes respond to them with 404 themselves.
export async function requireActivePhaseOfJob(request: FastifyRequest, reply: FastifyReply) {
  const { id } = request.params as { id: string };
  const [row] = await request.server.db
    .select({ completedAt: phases.completedAt })
    .from(jobs)
    .innerJoin(phases, eq(phases.id, jobs.phaseId))
    .where(and(eq(jobs.id, id), eq(jobs.userId, request.userId)));
  if (row?.completedAt) return rejectAsCompleted(reply);
}

export async function requireActivePhaseOfApplication(
  { params, userId, server }: FastifyRequest,
  reply: FastifyReply,
) {
  const { id } = params as { id: string };
  if (await isInCompletedPhase(server.db, id, userId)) return rejectAsCompleted(reply);
}

export async function requireOwnPhase(
  { params, userId, server }: FastifyRequest,
  reply: FastifyReply,
) {
  const { id } = params as { id: string };
  const [phase] = await server.db
    .select({ id: phases.id })
    .from(phases)
    .where(ownPhase(id, userId));
  if (!phase) return reply.code(404).send({ error: "Not Found" });
}
