import { demoLimits, type DemoErrorCode, type DemoResource } from "@appligator/shared";
import { eq, inArray } from "drizzle-orm";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { Database } from "../db/database.ts";
import { activities, applications, jobs, phases } from "../db/schema.ts";
import { startDemoSession } from "./demoSessions.ts";

declare module "fastify" {
  interface FastifyContextConfig {
    blockedInDemo?: boolean;
    createsInDemo?: DemoResource;
  }
}

function countOf(db: Database, resource: DemoResource, userId: string) {
  if (resource === "jobs") return db.$count(jobs, eq(jobs.userId, userId));
  if (resource === "phases") return db.$count(phases, eq(phases.userId, userId));

  const ownApplications = db
    .select({ id: applications.id })
    .from(applications)
    .where(eq(applications.userId, userId));
  return db.$count(activities, inArray(activities.applicationId, ownApplications));
}

function exceedsDemoSize({ headers }: FastifyRequest) {
  // Without a length the size is only known once the body has been read.
  if (headers["transfer-encoding"]) return true;
  return Number(headers["content-length"] ?? 0) > demoLimits.requestBytes;
}

function reject(reply: FastifyReply, error: DemoErrorCode) {
  return reply.code(403).send({ error });
}

/** The demo is open to everyone, so it must not hold access data or fill up the database. */
export function protectDemo(app: FastifyInstance) {
  app.addHook("onRequest", async (request, reply) => {
    if (!request.isDemo) return;
    const { blockedInDemo, createsInDemo } = request.routeOptions.config;
    const { userId } = request;

    if (blockedInDemo) return reject(reply, "demoRestricted");
    if (exceedsDemoSize(request)) return reject(reply, "demoLimitReached");

    await startDemoSession(app.db, userId, request.headers["accept-language"]);
    if (
      createsInDemo &&
      (await countOf(app.db, createsInDemo, userId)) >= demoLimits[createsInDemo]
    ) {
      return reject(reply, "demoLimitReached");
    }
  });
}
