import type { ActivityInput, JobInput, Phase } from "@appligator/shared";
import { and, eq } from "drizzle-orm";
import { beforeEach, expect, test } from "vite-plus/test";
import { activities, applications, jobs, mailMessages, phases } from "../db/schema.ts";
import { buildTestApp, signToken } from "../testAuth.ts";
import { createTestDatabase } from "../testDatabase.ts";

const db = await createTestDatabase();
const app = buildTestApp({ db });

const jobInput: JobInput = {
  link: null,
  description: "",
  summary: "",
  company: "Acme",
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

const submission: ActivityInput = {
  type: "applicationSubmitted",
  occurredAt: "2026-10-30T09:15:00.000Z",
  terms: null,
  appointmentAt: null,
  dueDate: null,
  responseDeadline: null,
  notes: "",
  attachments: [],
};

const unknownId = "8f9c1a52-7d1e-4b8a-9a43-1c2d3e4f5a6b";

beforeEach(async () => {
  await db.delete(mailMessages);
  await db.delete(applications);
  await db.delete(jobs);
  await db.delete(phases);
});

async function request(
  method: "GET" | "POST" | "PUT" | "DELETE",
  url: string,
  { body, userId = "user-id" }: { body?: unknown; userId?: string } = {},
) {
  return app.inject({
    method,
    url,
    headers: { authorization: `Bearer ${await signToken({ sub: userId })}` },
    ...(body === undefined ? {} : { payload: body as object }),
  });
}

async function startPhase(name: string | null = null, completeActive = false): Promise<Phase> {
  return (await request("POST", "/phases", { body: { name, completeActive } })).json();
}

async function listPhases(): Promise<Phase[]> {
  return (await request("GET", "/phases")).json();
}

async function createJob(): Promise<string> {
  return (await request("POST", "/jobs", { body: jobInput })).json().id;
}

async function createApplication(...types: ActivityInput["type"][]): Promise<string> {
  const jobId = await createJob();
  const body = { jobId, activity: submission };
  const { id } = (await request("POST", "/applications", { body })).json();
  for (const [index, type] of types.entries()) {
    const occurredAt = `2026-11-0${index + 1}T09:00:00.000Z`;
    await request("POST", `/applications/${id}/activities`, {
      body: { ...submission, type, occurredAt },
    });
  }
  return id;
}

function complete(id: string, userId?: string) {
  return request("POST", `/phases/${id}/completion`, { userId });
}

test("POST /phases starts a phase", async () => {
  const response = await request("POST", "/phases", {
    body: { name: null, completeActive: false },
  });

  expect(response.statusCode).toBe(201);
  expect(response.json()).toEqual({
    id: expect.any(String),
    name: null,
    startedAt: expect.any(String),
    completedAt: null,
    jobCount: 0,
    applicationCount: 0,
    pendingApplicationCount: 0,
  });
});

test("POST /phases rejects a second active phase", async () => {
  await startPhase();

  const response = await request("POST", "/phases", {
    body: { name: null, completeActive: false },
  });

  expect(response.statusCode).toBe(409);
  expect(response.json()).toEqual({ error: "activePhaseExists" });
  expect(await listPhases()).toHaveLength(1);
});

test("POST /phases completes the active phase if asked to", async () => {
  await startPhase("First");
  const applicationId = await createApplication();

  await startPhase("Second", true);

  expect(await listPhases()).toMatchObject([
    { name: "Second", completedAt: null, applicationCount: 0 },
    { name: "First", completedAt: expect.any(String), applicationCount: 1 },
  ]);
  expect((await request("GET", `/applications/${applicationId}`)).json().status).toBe("noResponse");
});

test("GET /phases counts the jobs and applications of only the user's phases", async () => {
  await request("POST", "/phases", {
    body: { name: "Other", completeActive: false },
    userId: "other-user",
  });
  await startPhase();
  await createJob();
  await createApplication();
  await createApplication("rejectionReceived");

  expect(await listPhases()).toMatchObject([
    { jobCount: 3, applicationCount: 2, pendingApplicationCount: 1 },
  ]);
});

test("PUT /phases/:id renames an active phase only", async () => {
  const { id } = await startPhase();

  const renamed = await request("PUT", `/phases/${id}`, { body: { name: "Berlin" } });
  expect(renamed.json()).toMatchObject({ id, name: "Berlin" });

  await complete(id);
  const rejected = await request("PUT", `/phases/${id}`, { body: { name: "Hamburg" } });
  expect(rejected.statusCode).toBe(409);
  expect(await listPhases()).toMatchObject([{ name: "Berlin" }]);
});

test("the completion ends the pending applications and keeps the results of the others", async () => {
  const { id } = await startPhase();
  const pending = await Promise.all([
    createApplication(),
    createApplication("interviewHeld"),
    createApplication("offerReceived"),
    createApplication("applicationPaused"),
  ]);
  const accepted = await createApplication("offerReceived", "offerAccepted");

  const response = await complete(id);

  expect(response.json()).toMatchObject({
    completedAt: expect.any(String),
    pendingApplicationCount: 0,
  });
  for (const applicationId of pending) {
    const application = (await request("GET", `/applications/${applicationId}`)).json();
    expect(application).toMatchObject({ status: "noResponse", isNew: false });
    const [latest] = (await request("GET", `/applications/${applicationId}/activities`)).json();
    expect(latest).toMatchObject({ type: "noResponse", automatic: true });
  }
  expect((await request("GET", `/applications/${accepted}`)).json().status).toBe("accepted");
  const added = await db
    .select()
    .from(activities)
    .where(and(eq(activities.applicationId, accepted), eq(activities.type, "noResponse")));
  expect(added).toEqual([]);
});

test("a phase can only be completed once", async () => {
  const { id } = await startPhase();
  await complete(id);

  const response = await complete(id);

  expect(response.statusCode).toBe(409);
  expect(response.json()).toEqual({ error: "phaseCompleted" });
});

test("phases of other users and unknown phases respond with 404", async () => {
  const { id } = await startPhase();
  const body = { name: "Stolen" };

  expect((await complete(id, "other-user")).statusCode).toBe(404);
  expect((await complete(unknownId)).statusCode).toBe(404);
  expect((await request("PUT", `/phases/${id}`, { body, userId: "other-user" })).statusCode).toBe(
    404,
  );
  expect(await listPhases()).toMatchObject([{ name: null, completedAt: null }]);
});

test("the completion discards suggestions for its applications", async () => {
  const { id } = await startPhase();
  const applicationId = await createApplication();
  await db.insert(mailMessages).values({
    userId: "user-id",
    messageIdHash: "hash",
    folder: "inbox",
    content: { subject: "", from: "", to: "", sentAt: null, body: "", attachmentCount: 0 },
    suggestion: {
      applicationId,
      activityType: "other",
      appointmentAt: null,
      dueDate: null,
      responseDeadline: null,
    },
  });

  await complete(id);

  const [message] = await db.select().from(mailMessages);
  expect(message!.suggestion).toBeNull();
});

test("lists and counts cover the active phase unless another one is asked for", async () => {
  const first = await startPhase();
  await createApplication();
  await startPhase(null, true);
  await createJob();

  const sizes = async (query: string) => {
    const [jobPage, applicationPage, jobCounts, applicationCounts] = await Promise.all(
      ["/jobs", "/applications", "/jobs/status-counts", "/applications/status-counts"].map(
        async (path) => (await request("GET", `${path}${query}`)).json(),
      ),
    );
    return [jobPage.items.length, applicationPage.items.length, jobCounts, applicationCounts];
  };

  expect(await sizes("")).toEqual([1, 0, [{ status: "open", count: 1 }], []]);
  expect(await sizes(`?phaseId=${first.id}`)).toEqual([
    1,
    1,
    [{ status: "applied", count: 1 }],
    [{ status: "noResponse", count: 1 }],
  ]);
});

test("GET /jobs shows nothing of another user's phase", async () => {
  const { id } = await startPhase();
  await createJob();

  const response = await request("GET", `/jobs?phaseId=${id}`, { userId: "other-user" });

  expect(response.json().items).toEqual([]);
});

test("POST /jobs responds with 409 without an active phase", async () => {
  const response = await request("POST", "/jobs", { body: jobInput });

  expect(response.statusCode).toBe(409);
  expect(response.json()).toEqual({ error: "noActivePhase" });
});

test("jobs, applications and activities of a completed phase can't be changed", async () => {
  const { id } = await startPhase();
  const jobId = await createJob();
  const applicationId = await createApplication();
  const [activity] = (await request("GET", `/applications/${applicationId}/activities`)).json();
  await db.insert(mailMessages).values({
    userId: "user-id",
    messageIdHash: "hash",
    folder: "inbox",
    content: { subject: "", from: "", to: "", sentAt: null, body: "", attachmentCount: 0 },
  });
  const [message] = await db.select().from(mailMessages);
  await complete(id);

  const {
    link: _link,
    description: _description,
    summary: _summary,
    applicationDeadline: _applicationDeadline,
    ...applicationInput
  } = jobInput;
  const activityUrl = `/applications/${applicationId}/activities/${activity.id}`;
  const responses = await Promise.all([
    request("PUT", `/jobs/${jobId}`, { body: jobInput }),
    request("PUT", `/jobs/${jobId}/pin`, { body: { pinned: true } }),
    request("DELETE", `/jobs/${jobId}`),
    request("POST", "/applications", { body: { jobId, activity: submission } }),
    request("PUT", `/applications/${applicationId}`, { body: applicationInput }),
    request("PUT", `/applications/${applicationId}/pin`, { body: { pinned: true } }),
    request("DELETE", `/applications/${applicationId}`),
    request("POST", `/applications/${applicationId}/activities`, { body: submission }),
    request("PUT", activityUrl, { body: submission }),
    request("PUT", `${activityUrl}/details-review`),
    request("DELETE", activityUrl),
    request("POST", `/mail/messages/${message!.id}/assignment`, {
      body: { applicationId, activity: submission },
    }),
  ]);

  expect(responses.map((response) => [response.statusCode, response.json()])).toEqual(
    responses.map(() => [409, { error: "phaseCompleted" }]),
  );
});

test("an email assigned in a completed phase stays assigned", async () => {
  const { id } = await startPhase();
  const applicationId = await createApplication();
  const [message] = await db
    .insert(mailMessages)
    .values({
      userId: "user-id",
      messageIdHash: "hash",
      folder: "inbox",
      status: "assigned",
      applicationId,
      content: { subject: "", from: "", to: "", sentAt: null, body: "", attachmentCount: 0 },
    })
    .returning();
  await complete(id);

  const response = await request("DELETE", `/mail/messages/${message!.id}/assignment`);

  expect(response.statusCode).toBe(409);
});

test("a completed phase can still be viewed", async () => {
  const { id } = await startPhase();
  const applicationId = await createApplication();
  await complete(id);

  expect((await request("POST", `/applications/${applicationId}/view`)).statusCode).toBe(204);
});

test("GET /phases/:id/flow counts the applications by their path", async () => {
  const { id } = await startPhase();
  await createJob();
  await createApplication();
  await createApplication();
  await createApplication("interviewHeld", "offerReceived", "offerAccepted");

  const flow = (await request("GET", `/phases/${id}/flow`)).json();

  expect(flow).toHaveLength(2);
  expect(flow).toEqual(
    expect.arrayContaining([
      { interviewed: false, offered: false, outcome: "pending", count: 2 },
      { interviewed: true, offered: true, outcome: "accepted", count: 1 },
    ]),
  );
});

test("GET /phases/:id/flow keeps the interviews of applications without a response", async () => {
  const { id } = await startPhase();
  await createApplication("interviewHeld");
  await complete(id);

  expect((await request("GET", `/phases/${id}/flow`)).json()).toEqual([
    { interviewed: true, offered: false, outcome: "noResponse", count: 1 },
  ]);
});

test("GET /phases/:id/flow responds with 404 for the phase of another user", async () => {
  const { id } = await startPhase();

  const response = await request("GET", `/phases/${id}/flow`, { userId: "other-user" });

  expect(response.statusCode).toBe(404);
});

async function addActivity(applicationId: string, input: Partial<ActivityInput>) {
  const url = `/applications/${applicationId}/activities`;
  const body = { ...submission, ...input };
  return (await request("POST", url, { body })).json().id as string;
}

async function getJson(url: string) {
  return (await request("GET", url)).json();
}

function idsOf({ items }: { items: { id: string }[] }) {
  return items.map(({ id }) => id);
}

test("GET /phases/:id/activities pages through the activities of the phase, latest first", async () => {
  const { id } = await startPhase();
  await createApplication("offerReceived");
  await complete(id);
  await startPhase();
  await createApplication();

  const first = await getJson(`/phases/${id}/activities?limit=2`);
  const second = await getJson(`/phases/${id}/activities?limit=2&cursor=${first.nextCursor}`);

  expect(first.items.map(({ type }: { type: string }) => type)).toEqual([
    "noResponse",
    "offerReceived",
  ]);
  expect(first.items[0]).toEqual({
    id: expect.any(String),
    type: "noResponse",
    occurredAt: expect.any(String),
    appointmentAt: null,
    dueDate: null,
    responseDeadline: null,
    application: { id: expect.any(String), company: "Acme", position: "Developer" },
  });
  expect(second).toMatchObject({ items: [{ type: "applicationSubmitted" }], nextCursor: null });
});

test("GET /phases/:id/activities pages through activities that happened at the same time", async () => {
  const { id } = await startPhase();
  for (let index = 0; index < 5; index += 1) await createApplication();

  const seen: string[] = [];
  let cursor: string | null = "";
  while (cursor !== null) {
    const query: string = cursor && `&cursor=${cursor}`;
    const page = await getJson(`/phases/${id}/activities?limit=2${query}`);
    seen.push(...idsOf(page));
    cursor = page.nextCursor;
  }

  expect(seen).toHaveLength(5);
  expect(new Set(seen).size).toBe(5);
});

test("GET /phases/:id/activities lists activities of the same time in the order they were added", async () => {
  const { id } = await startPhase();
  const applicationId = await createApplication();
  const added: string[] = [];
  for (let index = 0; index < 6; index += 1) added.push(await addActivity(applicationId, {}));

  const first = await getJson(`/phases/${id}/activities?limit=4`);
  const second = await getJson(`/phases/${id}/activities?limit=4&cursor=${first.nextCursor}`);

  expect([...idsOf(first), ...idsOf(second)].slice(0, 6)).toEqual(added.toReversed());
});

test("GET /phases/:id/upcoming-activities pages through the open steps in the order they are due", async () => {
  const { id } = await startPhase();
  const applicationId = await createApplication();
  const later = await addActivity(applicationId, { type: "taskReceived", dueDate: "2026-12-09" });
  const undated = await addActivity(applicationId, { type: "documentsRequested" });
  const soon = await addActivity(await createApplication(), {
    type: "interviewScheduled",
    appointmentAt: "2026-12-07T23:30:00.000Z",
  });
  const url = `/phases/${id}/upcoming-activities?timeZone=Europe/Berlin`;

  const first = await getJson(`${url}&limit=2`);
  const second = await getJson(`${url}&limit=2&cursor=${first.nextCursor}`);

  expect(idsOf(first)).toEqual([soon, later]);
  expect(idsOf(second)).toEqual([undated]);
  expect(second.nextCursor).toBeNull();
  expect(idsOf(await getJson(`${url}&date=2026-12-08`))).toEqual([soon]);
  expect(await getJson(`/phases/${id}/activity-counts`)).toEqual({ upcoming: 3, past: 5 });
});

test("GET /phases/:id/upcoming-activities rejects an unknown time zone", async () => {
  const { id } = await startPhase();

  const response = await request("GET", `/phases/${id}/upcoming-activities?timeZone=Moon`);

  expect(response.statusCode).toBe(400);
});

test("GET /phases/:id/upcoming-days marks the days with an open step", async () => {
  const { id } = await startPhase();
  const today = new Date().toISOString().slice(0, 10);
  await addActivity(await createApplication(), { type: "taskReceived", dueDate: today });

  const days = await getJson(`/phases/${id}/upcoming-days?timeZone=UTC`);

  expect(days).toHaveLength(7);
  expect(days[0]).toEqual({ date: today, types: ["taskReceived"] });
});

test.each(["activities", "activity-counts", "upcoming-activities", "upcoming-days"])(
  "GET /phases/:id/%s responds with 404 for the phase of another user",
  async (path) => {
    const { id } = await startPhase();

    const response = await request("GET", `/phases/${id}/${path}?timeZone=UTC`, {
      userId: "other-user",
    });

    expect(response.statusCode).toBe(404);
  },
);
