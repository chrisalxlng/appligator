import { applicationStatuses, demoLimits } from "@appligator/shared";
import { eq, like } from "drizzle-orm";
import { beforeEach, expect, test, vi } from "vite-plus/test";
import {
  activities,
  applications,
  demoSessions,
  jobs,
  mailAccounts,
  mailMessages,
  phases,
} from "../db/schema.ts";
import { buildTestApp, signToken } from "../testAuth.ts";
import { createTestDatabase } from "../testDatabase.ts";
import { deleteOldDemoSessions } from "./demoSessions.ts";

const db = await createTestDatabase();
const verifyMailAccess = vi.fn(async () => undefined);
const readNewMail = vi.fn();
const app = buildTestApp({ db, mail: { verifyMailAccess, readNewMail } });

const hour = 60 * 60 * 1000;
const jobInput = {
  link: null,
  description: "",
  summary: "",
  company: "Initech",
  position: "Developer",
  applicationDeadline: null,
  companyType: null,
  employeeCount: null,
  salary: null,
  bonuses: [],
  benefits: [],
  employmentType: null,
  workModel: null,
  homeOfficePercentage: null,
  workingHours: null,
  locations: [],
  commuteDistance: null,
  commuteDuration: null,
  vacationDays: null,
  startDate: null,
  contractTerm: null,
  probationMonths: null,
  noticePeriod: null,
  notes: "",
};
const activityInput = {
  type: "other",
  occurredAt: "2027-01-01T10:00:00.000Z",
  terms: null,
  appointmentAt: null,
  dueDate: null,
  responseDeadline: null,
  notes: "",
  attachments: [],
};

async function request(
  method: "GET" | "POST" | "PUT" | "DELETE",
  url: string,
  { body, sid = "a", language = "en" }: { body?: object; sid?: string; language?: string } = {},
) {
  const token = await signToken({ sub: "demo-user", is_demo: true, sid });
  return app.inject({
    method,
    url,
    payload: body,
    headers: { authorization: `Bearer ${token}`, "accept-language": language },
  });
}

async function firstApplicationId() {
  return (await request("GET", "/applications")).json().items[0].id as string;
}

beforeEach(async () => {
  for (const table of [mailMessages, mailAccounts, applications, jobs, phases, demoSessions]) {
    await db.delete(table);
  }
  verifyMailAccess.mockClear();
});

test("fills a new session with an active and an archived phase", async () => {
  const response = await request("GET", "/phases");

  expect(response.json()).toEqual([
    expect.objectContaining({ name: "The next step", completedAt: null }),
    expect.objectContaining({ name: "My first job", completedAt: expect.any(String) }),
  ]);
});

test("covers every application status", async () => {
  const phaseList = (await request("GET", "/phases")).json();
  const statuses = new Set<string>();
  for (const { id } of phaseList) {
    const counts = (await request("GET", `/applications/status-counts?phaseId=${id}`)).json();
    for (const { status } of counts) statuses.add(status);
  }

  expect([...statuses].toSorted()).toEqual([...applicationStatuses].toSorted());
});

test("serves every record of the demo data", async () => {
  const phaseList = (await request("GET", "/phases")).json();
  for (const { id, jobCount } of phaseList) {
    const list = (await request("GET", `/jobs?phaseId=${id}&limit=50`)).json().items;
    expect(list).toHaveLength(jobCount);
    for (const job of list) {
      expect((await request("GET", `/jobs/${job.id}`)).statusCode).toBe(200);
    }
  }
  const mails = (await request("GET", "/mail/messages")).json().items;
  expect(mails.some((mail: { hasSuggestion: boolean }) => mail.hasSuggestion)).toBe(true);
  for (const mail of mails) {
    expect((await request("GET", `/mail/messages/${mail.id}`)).statusCode).toBe(200);
  }
  for (const { id } of await db.select().from(applications)) {
    expect((await request("GET", `/applications/${id}`)).statusCode).toBe(200);
    expect((await request("GET", `/applications/${id}/activities`)).statusCode).toBe(200);
  }
});

test("has only past activities and only upcoming dates in the active phase", async () => {
  await request("GET", "/phases");
  const now = Date.now();
  const rows = await db.select().from(activities);

  expect(rows.every(({ occurredAt }) => occurredAt.getTime() < now)).toBe(true);
  const upcoming = (await request("GET", "/phases")).json()[0];
  const steps = await request(
    "GET",
    `/phases/${upcoming.id}/upcoming-activities?timeZone=Europe/Berlin`,
  );
  expect(steps.json().items.length).toBeGreaterThan(2);
  for (const { appointmentAt, dueDate, responseDeadline } of steps.json().items) {
    expect(new Date(appointmentAt ?? dueDate ?? responseDeadline).getTime()).toBeGreaterThan(now);
  }
});

test("writes the demo data in the language of the browser", async () => {
  const response = await request("GET", "/phases", { language: "de-DE,de;q=0.9,en;q=0.8" });

  expect(response.json()[0].name).toBe("Der nächste Schritt");
});

test("keeps the data of a session and separates it from other sessions", async () => {
  const [phase] = (await request("GET", "/phases", { sid: "a" })).json();
  await request("PUT", `/phases/${phase.id}`, { body: { name: "Renamed" }, sid: "a" });

  const own = (await request("GET", "/phases", { sid: "a" })).json();
  const other = (await request("GET", "/phases", { sid: "b" })).json();

  expect(own[0]).toMatchObject({ id: phase.id, name: "Renamed" });
  expect(other[0].name).toBe("The next step");
  expect((await request("GET", `/phases/${phase.id}/flow`, { sid: "b" })).statusCode).toBe(404);
});

test("fills a session only once for concurrent requests", async () => {
  const responses = await Promise.all([1, 2, 3].map(() => request("GET", "/phases")));

  for (const response of responses) expect(response.json()).toHaveLength(2);
});

test("rejects a demo token without a session", async () => {
  const token = await signToken({ is_demo: true });
  const response = await app.inject({
    url: "/phases",
    headers: { authorization: `Bearer ${token}` },
  });

  expect(response.statusCode).toBe(401);
});

test("gives regular users no demo data", async () => {
  const token = await signToken({ is_demo: false, sid: "a" });
  const response = await app.inject({
    url: "/phases",
    headers: { authorization: `Bearer ${token}` },
  });

  expect(response.json()).toEqual([]);
  expect(await db.$count(demoSessions)).toBe(0);
});

test.each([
  ["PUT", "/ai/settings"],
  ["DELETE", "/ai/settings"],
  ["POST", "/ai/settings/verification"],
  ["POST", "/ai/job-extraction"],
  ["POST", "/ai/job-import"],
  ["PUT", "/mail/account"],
  ["DELETE", "/mail/account"],
  ["POST", "/mail/sync"],
  ["POST", "/mail/messages/5d4a4e8b-1f17-47d2-8dee-935562e8525d/auto-assignment"],
] as const)("blocks %s %s", async (method, url) => {
  await request("GET", "/phases");

  const response = await request(method, url, {
    body: { host: "imap.example.com", username: "me", password: "secret" },
  });

  expect(response.statusCode).toBe(403);
  expect(response.json()).toEqual({ error: "demoRestricted" });
  expect(verifyMailAccess).not.toHaveBeenCalled();
  expect(await db.$count(mailAccounts)).toBe(1);
});

test("never connects to the mailbox of the demo", async () => {
  await request("GET", "/phases");

  await app.mailSync.syncDueAccounts();

  expect(readNewMail).not.toHaveBeenCalled();
});

test("limits the number of jobs", async () => {
  await request("GET", "/phases");
  const free = demoLimits.jobs - (await db.$count(jobs));

  for (let index = 0; index < free; index++) {
    expect((await request("POST", "/jobs", { body: jobInput })).statusCode).toBe(201);
  }
  const response = await request("POST", "/jobs", { body: jobInput });

  expect(response.statusCode).toBe(403);
  expect(response.json()).toEqual({ error: "demoLimitReached" });
  expect((await request("GET", "/phases", { sid: "b" })).statusCode).toBe(200);
});

test("limits the number of activities, including those of applications and emails", async () => {
  const applicationId = await firstApplicationId();
  const free = demoLimits.activities - (await db.$count(activities));
  await db.insert(activities).values(
    Array.from({ length: free }, () => ({
      applicationId,
      type: "other" as const,
      occurredAt: new Date(),
    })),
  );
  const [openJob] = (await request("GET", "/jobs?status=open")).json().items;
  const [pendingMail] = (await request("GET", "/mail/messages?status=pending")).json().items;

  const responses = [
    await request("POST", `/applications/${applicationId}/activities`, { body: activityInput }),
    await request("POST", "/applications", {
      body: { jobId: openJob.id, activity: activityInput },
    }),
    await request("POST", `/mail/messages/${pendingMail.id}/assignment`, {
      body: { applicationId, activity: activityInput },
    }),
  ];

  for (const response of responses) {
    expect(response.json()).toEqual({ error: "demoLimitReached" });
  }
});

test("limits the number of phases", async () => {
  await request("GET", "/phases");
  const body = { name: null, completeActive: true };

  for (let index = 2; index < demoLimits.phases; index++) {
    expect((await request("POST", "/phases", { body })).statusCode).toBe(201);
  }

  expect((await request("POST", "/phases", { body })).json()).toEqual({
    error: "demoLimitReached",
  });
});

test("limits the size of a request", async () => {
  const body = { ...jobInput, description: "x".repeat(demoLimits.requestBytes) };

  expect((await request("POST", "/jobs", { body })).json()).toEqual({ error: "demoLimitReached" });
});

test("deletes sessions after a day", async () => {
  await request("GET", "/phases", { sid: "old" });
  await request("GET", "/phases", { sid: "new" });
  await db.insert(phases).values({ userId: "regular-user" });
  await db
    .update(demoSessions)
    .set({ createdAt: new Date(Date.now() - 25 * hour) })
    .where(eq(demoSessions.userId, "demo:old"));

  await deleteOldDemoSessions(db);

  expect(await db.select({ userId: demoSessions.userId }).from(demoSessions)).toEqual([
    { userId: "demo:new" },
  ]);
  expect(await db.$count(phases, like(phases.userId, "demo:%"))).toBe(2);
  expect(await db.$count(phases, eq(phases.userId, "regular-user"))).toBe(1);
});

test("replaces the oldest session when there are too many", async () => {
  await db.insert(demoSessions).values(
    Array.from({ length: 100 }, (_, index) => ({
      userId: `demo:${index}`,
      createdAt: new Date(Date.now() - (index + 1) * 1000),
    })),
  );

  await request("GET", "/phases", { sid: "latest" });

  expect(await db.$count(demoSessions)).toBe(100);
  expect(await db.$count(demoSessions, eq(demoSessions.userId, "demo:99"))).toBe(0);
  expect(await db.$count(demoSessions, eq(demoSessions.userId, "demo:latest"))).toBe(1);
});
