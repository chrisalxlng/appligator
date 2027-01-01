import { detectLanguage } from "@appligator/shared";
import { asc, desc, eq, inArray, lt } from "drizzle-orm";
import type { FastifyBaseLogger } from "fastify";
import type { Database } from "../db/database.ts";
import {
  applications,
  demoSessions,
  jobs,
  mailAccounts,
  mailAssignments,
  mailMessages,
  phases,
} from "../db/schema.ts";
import { insertDemoData } from "./demoData.ts";

const hour = 60 * 60 * 1000;
const sessionLifetimeMs = 24 * hour;
const maxSessions = 100;

export async function startDemoSession(db: Database, userId: string, acceptLanguage = "") {
  const [existing] = await db
    .select({ userId: demoSessions.userId })
    .from(demoSessions)
    .where(eq(demoSessions.userId, userId));
  if (existing) return;

  await db.transaction(async (tx) => {
    // Waits for a concurrent first request of the same session, until its data is complete.
    const [started] = await tx
      .insert(demoSessions)
      .values({ userId })
      .onConflictDoNothing()
      .returning();
    if (!started) return;

    await insertDemoData(tx, userId, detectLanguage(acceptLanguage));
    await deleteOldDemoSessions(tx);
  });
}

async function deleteSessions(tx: Database, userIds: string[]) {
  if (userIds.length === 0) return;

  const tablesInDeletionOrder = [
    mailMessages,
    mailAssignments,
    mailAccounts,
    applications,
    jobs,
    phases,
    demoSessions,
  ];
  for (const table of tablesInDeletionOrder) {
    await tx.delete(table).where(inArray(table.userId, userIds));
  }
}

export async function deleteOldDemoSessions(db: Database) {
  await db.transaction(async (tx) => {
    const expired = await tx
      .select({ userId: demoSessions.userId })
      .from(demoSessions)
      .where(lt(demoSessions.createdAt, new Date(Date.now() - sessionLifetimeMs)));
    const surplus = await tx
      .select({ userId: demoSessions.userId })
      .from(demoSessions)
      .orderBy(desc(demoSessions.createdAt), asc(demoSessions.userId))
      .offset(maxSessions);
    await deleteSessions(
      tx,
      [...expired, ...surplus].map(({ userId }) => userId),
    );
  });
}

export function startDemoCleanup(db: Database, log: FastifyBaseLogger) {
  const timer = setInterval(() => {
    deleteOldDemoSessions(db).catch((error: unknown) =>
      log.error(error, "Deleting old demo sessions failed"),
    );
  }, hour);
  return () => clearInterval(timer);
}
