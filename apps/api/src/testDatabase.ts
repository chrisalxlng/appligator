import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import type { Database } from "./db/database.ts";
import * as schema from "./db/schema.ts";
import { findActivePhaseId } from "./routes/phaseAccess.ts";

export async function createTestDatabase() {
  const db = drizzle({ client: new PGlite(), schema, casing: "snake_case" });
  await migrate(db, { migrationsFolder: new URL("../drizzle", import.meta.url).pathname });
  return db;
}

const testUserIds = ["user", "user-id", "other-user", "other-user-id"];

export async function restartPhases(db: Database) {
  await db.delete(schema.phases);
  await db.insert(schema.phases).values(testUserIds.map((userId) => ({ userId })));
}

export async function activePhaseIdOf(db: Database, userId: string) {
  return (await findActivePhaseId(db, userId))!;
}
