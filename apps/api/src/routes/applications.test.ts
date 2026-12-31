import type { ActivityInput, ApplicationInput, JobInput } from "@appligator/shared";
import { eq } from "drizzle-orm";
import { beforeEach, expect, test } from "vite-plus/test";
import { activities, applications, jobs } from "../db/schema.ts";
import { buildTestApp, signToken } from "../testAuth.ts";
import { activePhaseIdOf, createTestDatabase, restartPhases } from "../testDatabase.ts";

const db = await createTestDatabase();
const app = buildTestApp({ db });

const jobInput: JobInput = {
  link: "https://www.stepstone.de/jobs/view/123",
  description: "<p>Description</p>",
  summary: "<p>Summary</p>",
  company: "Randstad Digital Germany AG",
  position: "Lead Developer Frontend",
  applicationDeadline: "2026-12-31",
  companyType: "corporation",
  employeeCount: 60_000,
  salary: { currency: "EUR", period: "year", min: 65_000, max: 75_000 },
  bonuses: ["13. Monatsgehalt"],
  benefits: ["Jobrad"],
  employmentType: "fullTime",
  workModel: "hybrid",
  homeOfficePercentage: 80,
  workingHours: { hours: 38.5, period: "week" },
  locations: ["Düsseldorf"],
  commuteDistance: 17,
  commuteDuration: 25,
  vacationDays: 30,
  startDate: "2027-02-01",
  contractTerm: { kind: "permanent" },
  probationMonths: 3,
  noticePeriod: { amount: 1, unit: "months", endOf: null },
  notes: "<p>Notes</p>",
};

const {
  link: _link,
  description: _description,
  summary: _summary,
  applicationDeadline: _applicationDeadline,
  ...inheritedInput
} = jobInput;

const changedInput: ApplicationInput = {
  ...inheritedInput,
  position: "Senior Developer Frontend",
  salary: null,
  bonuses: [],
  notes: "",
};

const { company: _company, notes: _notes, ...submittedTerms } = inheritedInput;

const submission: ActivityInput = {
  type: "applicationSubmitted",
  occurredAt: "2026-10-30T09:15:00.000Z",
  terms: {
    ...submittedTerms,
    salary: { currency: "EUR", period: "year", min: 80_000, max: 80_000 },
  },
  appointmentAt: null,
  dueDate: null,
  responseDeadline: null,
  notes: "<p>Sent via the career portal</p>",
  attachments: [{ kind: "link", url: "https://join.com/applications/1", title: "Portal" }],
};

beforeEach(async () => {
  await db.delete(applications);
  await db.delete(jobs);
  await restartPhases(db);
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

async function createJob(userId?: string, input: JobInput = jobInput) {
  return (await request("POST", "/jobs", { body: input, userId })).json();
}

async function apply(jobId: string, userId?: string) {
  return request("POST", "/applications", { body: { jobId, activity: submission }, userId });
}

async function createApplication(userId?: string) {
  const job = await createJob(userId);
  return (await apply(job.id, userId)).json();
}

test("POST /applications applies to a job with the terms and notes of the submission", async () => {
  const job = await createJob();

  const response = await apply(job.id);

  expect(response.statusCode).toBe(201);
  const application = response.json();
  expect(application).toEqual({
    ...inheritedInput,
    salary: submission.terms!.salary,
    notes: submission.notes,
    id: expect.any(String),
    phaseId: await activePhaseIdOf(db, "user-id"),
    status: "applied",
    isNew: false,
    appliedAt: "2026-10-30T09:15:00.000Z",
    pinned: false,
    job: { id: job.id, position: "Lead Developer Frontend" },
    createdAt: expect.any(String),
    updatedAt: expect.any(String),
  });
  expect((await request("GET", `/applications/${application.id}/activities`)).json()).toEqual([
    {
      ...submission,
      id: expect.any(String),
      detailsReviewed: false,
      automatic: false,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    },
  ]);
});

test("POST /applications leaves the details empty without terms", async () => {
  const job = await createJob();

  const response = await request("POST", "/applications", {
    body: { jobId: job.id, activity: { ...submission, terms: null, notes: "" } },
  });

  expect(response.json()).toMatchObject({
    company: "Randstad Digital Germany AG",
    position: "Lead Developer Frontend",
    salary: null,
    benefits: [],
    locations: [],
    workModel: null,
    notes: "",
  });
});

test("POST /applications refuses a second application to the same job", async () => {
  const job = await createJob();
  await apply(job.id);

  const response = await apply(job.id);

  expect(response.statusCode).toBe(409);
  expect(response.json()).toEqual({ error: "alreadyApplied" });
});

test("POST /applications does not apply to jobs of other users", async () => {
  const job = await createJob("other-user");

  const response = await apply(job.id);

  expect(response.statusCode).toBe(404);
});

const unknownJobId = "00000000-0000-4000-8000-000000000000";

test.each([
  ["an invalid job id", { jobId: "not-a-uuid", activity: submission }],
  [
    "an invalid date",
    { jobId: unknownJobId, activity: { ...submission, occurredAt: "30.10.2026" } },
  ],
  ["no activity", { jobId: unknownJobId }],
])("POST /applications rejects %s", async (_, body) => {
  const response = await request("POST", "/applications", { body });

  expect(response.statusCode).toBe(400);
});

test("GET /applications lists only the user's applications, newest first", async () => {
  const older = await createApplication();
  const newer = await createApplication();
  await createApplication("other-user");

  const response = await request("GET", "/applications");

  expect(response.json()).toEqual({
    items: [newer, older].map(({ id, company, position, status, isNew, pinned, createdAt }) => ({
      id,
      company,
      position,
      status,
      isNew,
      pinned,
      createdAt,
    })),
    nextCursor: null,
  });
});

test("GET /applications searches company and position of the user's applications", async () => {
  const match = await createApplication();
  await app.inject({
    method: "PUT",
    url: `/applications/${match.id}`,
    headers: { authorization: `Bearer ${await signToken({ sub: "user-id" })}` },
    payload: { ...changedInput, company: "Initech 100%" },
  });
  await createApplication();
  await createApplication("other-user");

  const byCompany = await request("GET", "/applications?search=initech%20100%25");
  const withWildcard = await request("GET", "/applications?search=%25");

  expect(byCompany.json().items.map(({ id }: { id: string }) => id)).toEqual([match.id]);
  expect(withWildcard.json().items.map(({ id }: { id: string }) => id)).toEqual([match.id]);
});

test("GET /applications pages through the applications with a cursor", async () => {
  const [oldest, middle, newest] = [
    await createApplication(),
    await createApplication(),
    await createApplication(),
  ];

  const firstPage = (await request("GET", "/applications?limit=2")).json();
  const secondPage = (
    await request("GET", `/applications?limit=2&cursor=${firstPage.nextCursor}`)
  ).json();

  expect(firstPage.items.map(({ id }: { id: string }) => id)).toEqual([newest.id, middle.id]);
  expect(secondPage).toEqual({
    items: [expect.objectContaining({ id: oldest.id })],
    nextCursor: null,
  });
});

test("GET /applications/status-counts counts the user's applications by status", async () => {
  await createApplication();
  await createApplication();
  await createApplication("other-user");

  const response = await request("GET", "/applications/status-counts");

  expect(response.json()).toEqual([{ status: "applied", count: 2 }]);
});

test("GET /applications/status-counts has no statuses without applications", async () => {
  expect((await request("GET", "/applications/status-counts")).json()).toEqual([]);
});

async function pin(id: string, pinned = true) {
  return request("PUT", `/applications/${id}/pin`, { body: { pinned } });
}

async function addActivity(applicationId: string, { automatic }: { automatic: boolean }) {
  await db.update(applications).set({ viewedAt: new Date("2026-10-30T10:00:00.000Z") });
  await db.insert(activities).values({
    applicationId,
    type: "interviewScheduled",
    occurredAt: new Date("2026-11-02T08:14:00.000Z"),
    createdAt: new Date("2026-11-02T08:15:00.000Z"),
    automatic,
  });
}

async function isNewInListAndDetail(id: string) {
  const { items } = (await request("GET", "/applications")).json();
  const detail = (await request("GET", `/applications/${id}`)).json();
  return [items.find((item: { id: string }) => item.id === id).isNew, detail.isNew];
}

test("GET /applications marks only the application with an unviewed automatic activity as new", async () => {
  const application = await createApplication();
  const other = await createApplication();

  await addActivity(application.id, { automatic: true });

  expect(await isNewInListAndDetail(application.id)).toEqual([true, true]);
  expect(await isNewInListAndDetail(other.id)).toEqual([false, false]);
});

test("GET /applications does not mark an application with an own activity as new", async () => {
  const application = await createApplication();

  await addActivity(application.id, { automatic: false });

  expect(await isNewInListAndDetail(application.id)).toEqual([false, false]);
});

test("GET /applications no longer marks an application whose automatic activity was removed", async () => {
  const application = await createApplication();
  await addActivity(application.id, { automatic: true });

  await db.delete(activities).where(eq(activities.automatic, true));

  expect(await isNewInListAndDetail(application.id)).toEqual([false, false]);
});

test("POST /applications/:id/view marks the application as viewed until the next automatic activity", async () => {
  const application = await createApplication();
  await addActivity(application.id, { automatic: true });

  const response = await request("POST", `/applications/${application.id}/view`);

  expect(response.statusCode).toBe(204);
  expect(await isNewInListAndDetail(application.id)).toEqual([false, false]);

  await addActivity(application.id, { automatic: true });
  expect(await isNewInListAndDetail(application.id)).toEqual([true, true]);
});

test("PUT /applications/:id/pin pins and unpins the application", async () => {
  const application = await createApplication();

  expect((await pin(application.id)).statusCode).toBe(204);
  expect((await request("GET", `/applications/${application.id}`)).json()).toMatchObject({
    pinned: true,
  });

  await pin(application.id, false);
  expect((await request("GET", `/applications/${application.id}`)).json()).toMatchObject({
    pinned: false,
  });
});

test("GET /applications lists the pinned applications first", async () => {
  const older = await createApplication();
  const newer = await createApplication();
  await pin(older.id);

  const { items } = (await request("GET", "/applications")).json();

  expect(items.map(({ id }: { id: string }) => id)).toEqual([older.id, newer.id]);
});

test("POST /applications takes over the pin of the job", async () => {
  const job = await createJob();
  await request("PUT", `/jobs/${job.id}/pin`, { body: { pinned: true } });

  const response = await apply(job.id);

  expect(response.json()).toMatchObject({ pinned: true });
});

test("GET /applications/:id returns the application", async () => {
  const application = await createApplication();

  const response = await request("GET", `/applications/${application.id}`);

  expect(response.statusCode).toBe(200);
  expect(response.json()).toEqual(application);
});

test("PUT /applications/:id changes the application but not the job", async () => {
  const application = await createApplication();

  const response = await request("PUT", `/applications/${application.id}`, {
    body: changedInput,
  });

  expect(response.statusCode).toBe(200);
  expect(response.json()).toMatchObject({
    ...changedInput,
    appliedAt: "2026-10-30T09:15:00.000Z",
    job: { id: application.job.id, position: "Lead Developer Frontend" },
  });
  expect((await request("GET", `/jobs/${application.job.id}`)).json()).toMatchObject(jobInput);
});

test("PUT /applications/:id rejects an application without position", async () => {
  const application = await createApplication();

  const response = await request("PUT", `/applications/${application.id}`, {
    body: { ...changedInput, position: " " },
  });

  expect(response.statusCode).toBe(400);
});

test("DELETE /applications/:id deletes the application and reopens the job", async () => {
  const application = await createApplication();

  const response = await request("DELETE", `/applications/${application.id}`);

  expect(response.statusCode).toBe(204);
  expect((await request("GET", `/applications/${application.id}`)).statusCode).toBe(404);
  expect((await request("GET", `/jobs/${application.job.id}`)).json()).toMatchObject({
    status: "open",
    application: null,
  });
});

test.each([
  ["GET", "", undefined],
  ["PUT", "", changedInput],
  ["DELETE", "", undefined],
  ["PUT", "/pin", { pinned: true }],
  ["POST", "/view", undefined],
] as const)(
  "%s /applications/:id%s does not reveal applications of other users",
  async (method, path, body) => {
    const application = await createApplication("other-user");

    const response = await request(method, `/applications/${application.id}${path}`, { body });

    expect(response.statusCode).toBe(404);
    expect(
      (await request("GET", `/applications/${application.id}`, { userId: "other-user" })).json(),
    ).toEqual(application);
  },
);

test("requires authentication", async () => {
  const response = await app.inject({ method: "GET", url: "/applications" });

  expect(response.statusCode).toBe(401);
});
