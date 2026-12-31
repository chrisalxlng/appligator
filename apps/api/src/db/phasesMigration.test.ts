import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { expect, onTestFinished, test } from "vite-plus/test";

const migrationsFolder = new URL("../../drizzle", import.meta.url).pathname;
const phasesMigration = "0015_add_phases";

async function migrationsBeforePhases() {
  const folder = await mkdtemp(join(tmpdir(), "migrations-"));
  onTestFinished(() => rm(folder, { recursive: true }));
  await cp(migrationsFolder, folder, { recursive: true });

  const journalPath = join(folder, "meta/_journal.json");
  const journal = JSON.parse(await readFile(journalPath, "utf8"));
  const end = journal.entries.findIndex(({ tag }: { tag: string }) => tag === phasesMigration);
  await writeFile(
    journalPath,
    JSON.stringify({ ...journal, entries: journal.entries.slice(0, end) }),
  );
  return folder;
}

test("existing jobs move into one active phase per user, starting with the first entry", async () => {
  const client = new PGlite();
  const db = drizzle({ client });
  await migrate(db, { migrationsFolder: await migrationsBeforePhases() });
  await client.exec(`
    insert into jobs (id, user_id, description, summary, company, position, created_at) values
      ('00000000-0000-4000-8000-000000000001', 'jane', '', '', 'Acme', 'A', '2026-10-20T00:00:00Z'),
      ('00000000-0000-4000-8000-000000000002', 'jane', '', '', 'Acme', 'B', '2026-10-25T00:00:00Z'),
      ('00000000-0000-4000-8000-000000000003', 'john', '', '', 'Acme', 'C', '2026-11-01T00:00:00Z');
    insert into applications (id, user_id, job_id, status, company, position) values
      ('00000000-0000-4000-8000-000000000004', 'jane', '00000000-0000-4000-8000-000000000002',
        'applied', 'Acme', 'B');
    insert into activities (application_id, type, occurred_at) values
      ('00000000-0000-4000-8000-000000000004', 'applicationSubmitted', '2026-10-17T00:00:00Z');
  `);

  await migrate(db, { migrationsFolder });

  const { rows } = await client.query(`
    select jobs.position, phases.user_id, phases.started_at, phases.completed_at
    from jobs join phases on phases.id = jobs.phase_id order by jobs.position
  `);
  const janesPhase = {
    user_id: "jane",
    started_at: new Date("2026-10-17T00:00:00Z"),
    completed_at: null,
  };
  expect(rows).toEqual([
    { position: "A", ...janesPhase },
    { position: "B", ...janesPhase },
    {
      position: "C",
      user_id: "john",
      started_at: new Date("2026-11-01T00:00:00Z"),
      completed_at: null,
    },
  ]);
  expect((await client.query("select 1 from phases")).rows).toHaveLength(2);
});
