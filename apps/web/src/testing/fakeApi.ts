import {
  applicationPathOf,
  applicationStatuses,
  applicationStatusOf,
  isSpecifiedDetail,
  jobStatuses,
  pendingApplicationStatuses,
  type Activity,
  type ActivityInput,
  type Application,
  type ApplicationCreate,
  type ApplicationInput,
  type Job,
  type Phase,
  type PhaseActivity,
  type PhaseCreate,
  type PhaseFlow,
  type PinInput,
  type JobInput,
  upcomingDaysOf,
  upcomingStepsOf,
} from "@appligator/shared";
import { vi } from "vite-plus/test";

interface RecordedRequest {
  method: string;
  path: string;
  body?: JobInput & ApplicationInput & ApplicationCreate & PinInput & ActivityInput & PhaseCreate;
}

export const activePhaseId = "3b0d5c7e-2f64-4c1b-8d0e-6a7b8c9d0e1f";

export function phaseWith(overrides: Partial<Phase> = {}): Phase {
  return {
    id: activePhaseId,
    name: null,
    startedAt: "2026-10-17T09:00:00.000Z",
    completedAt: null,
    jobCount: 0,
    applicationCount: 0,
    pendingApplicationCount: 0,
    ...overrides,
  };
}

export const jobFixture: Job = {
  phaseId: activePhaseId,
  id: "8f9c1a52-7d1e-4b8a-9a43-1c2d3e4f5a6b",
  link: "https://www.stepstone.de/jobs/view/123",
  description: "<h2>Introduction</h2><p>We build <strong>software</strong>.</p>",
  summary: "<p>Lead position with a focus on Angular.</p>",
  company: "Randstad Digital Germany AG",
  position: "Lead Developer Frontend",
  companyType: "corporation",
  employeeCount: 60_000,
  salary: { currency: "EUR", period: "year", min: 65_000, max: 75_000 },
  bonuses: ["13. Monatsgehalt", "Erfolgsbeteiligung"],
  benefits: ["50 € Brutto-Netto-Auszahlung"],
  employmentType: "fullTime",
  workModel: "hybrid",
  homeOfficePercentage: 80,
  workingHours: { hours: 38.5, period: "week" },
  locations: ["Düsseldorf", "Hamburg"],
  commuteDistance: 17,
  commuteDuration: 25,
  vacationDays: 30,
  startDate: "2027-02-01",
  contractTerm: { kind: "permanent" },
  probationMonths: 3,
  noticePeriod: { amount: 4, unit: "weeks", endOf: "month" },
  notes: "<p>Training budget of €2,000 per year</p>",
  applicationDeadline: "2026-12-31",
  status: "open",
  isNew: false,
  pinned: false,
  application: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export function jobWith(overrides: Partial<Job>): Job {
  return { ...jobFixture, ...overrides };
}

export function applicationFor(job: Job, overrides: Partial<Application> = {}): Application {
  const {
    link: _link,
    description: _description,
    summary: _summary,
    applicationDeadline: _applicationDeadline,
    status: _status,
    application: _application,
    id,
    position,
    ...details
  } = job;
  return {
    ...details,
    position,
    id: crypto.randomUUID(),
    status: "applied",
    isNew: false,
    appliedAt: "2026-10-30T09:15:00.000Z",
    job: { id, position },
    ...overrides,
  };
}

export function activityWith(overrides: Partial<Activity> = {}): Activity {
  return {
    id: crypto.randomUUID(),
    type: "applicationSubmitted",
    occurredAt: "2026-10-30T09:15:00.000Z",
    terms: null,
    appointmentAt: null,
    dueDate: null,
    responseDeadline: null,
    notes: "",
    attachments: [],
    detailsReviewed: false,
    automatic: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

export const fakePageSize = 30;

function json(data: unknown, status = 200) {
  return Response.json(data, { status });
}

function isInPhase(searchParams: URLSearchParams) {
  const phaseId = searchParams.get("phaseId");
  return (item: { phaseId: string }) => !phaseId || item.phaseId === phaseId;
}

function pinnedFirst<Item extends { pinned: boolean }>(items: Item[]) {
  return items.toSorted((a, b) => Number(b.pinned) - Number(a.pinned));
}

function page<Item extends { id: string }>(items: Item[], cursor: string | null, limit: number) {
  const start = cursor ? items.findIndex((item) => item.id === cursor) + 1 : 0;
  const pageItems = items.slice(start, start + limit);
  const hasMore = start + limit < items.length;
  return { pageItems, nextCursor: hasMore ? pageItems.at(-1)!.id : null };
}

function countByStatus<Status extends string>(
  items: { status: Status }[],
  statuses: readonly Status[],
) {
  return statuses
    .map((status) => ({ status, count: items.filter((item) => item.status === status).length }))
    .filter(({ count }) => count > 0);
}

export function createFakeApi(
  initialJobs: Job[] = [],
  initialApplications: Application[] = [],
  initialActivities: Record<string, Activity[]> = {},
  initialPhases: Phase[] = [phaseWith()],
) {
  let phases = [...initialPhases];
  let phasesFail = false;
  let jobs = [...initialJobs];
  let applications = [...initialApplications];
  const activities = new Map(
    applications.map((application) => [
      application.id,
      initialActivities[application.id] ??
        (application.appliedAt ? [activityWith({ occurredAt: application.appliedAt })] : []),
    ]),
  );
  const requests: RecordedRequest[] = [];
  const failures = new Map<string, { status: number; pathSuffix: string; error?: string }>();
  const holds = new Map<string, Promise<void>>();

  function withStatus(job: Job): Job {
    const found = applications.find((current) => current.job.id === job.id);
    const application = found && withDerivedFields(found);
    return {
      ...job,
      status: application ? "applied" : "open",
      application: application
        ? { id: application.id, position: application.position, status: application.status }
        : null,
    };
  }

  function withCounts(phase: Phase): Phase {
    const ofPhase = applications
      .filter(({ phaseId }) => phaseId === phase.id)
      .map(withDerivedFields);
    const isPending = ({ status }: Application) =>
      pendingApplicationStatuses.some((pending) => pending === status);
    return {
      ...phase,
      jobCount: jobs.filter(({ phaseId }) => phaseId === phase.id).length,
      applicationCount: ofPhase.length,
      pendingApplicationCount: ofPhase.filter(isPending).length,
    };
  }

  function flowOf(phaseId: string): PhaseFlow {
    return applications
      .filter((application) => application.phaseId === phaseId)
      .map((application) => ({
        ...applicationPathOf(
          withDerivedFields(application).status,
          activitiesOf(application.id).map(({ type }) => type),
        ),
        count: 1,
      }));
  }

  function phaseActivitiesOf(phaseId: string): PhaseActivity[] {
    return applications
      .filter((application) => application.phaseId === phaseId)
      .flatMap(({ id, company, position }) =>
        activitiesOf(id).map((activity) => ({
          ...activity,
          application: { id, company, position },
        })),
      )
      .toSorted((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  }

  function handlePhaseActivities(pathname: string, searchParams: URLSearchParams) {
    const [, , phaseId, resource] = pathname.split("/");
    const past = phaseActivitiesOf(phaseId!);
    const timeZone = searchParams.get("timeZone") ?? "UTC";
    const steps = upcomingStepsOf(past, timeZone);
    if (resource === "activity-counts") return json({ upcoming: steps.length, past: past.length });
    if (resource === "upcoming-days") return json(upcomingDaysOf(steps, timeZone));

    const date = searchParams.get("date");
    const upcoming = steps
      .filter(({ dueDate }) => !date || dueDate === date)
      .map(({ activity }) => activity);
    const { pageItems, nextCursor } = page(
      resource === "activities" ? past : upcoming,
      searchParams.get("cursor"),
      Number(searchParams.get("limit") ?? fakePageSize),
    );
    return json({ items: pageItems, nextCursor });
  }

  function handlePhases(
    method: string,
    pathname: string,
    searchParams: URLSearchParams,
    body?: PhaseCreate,
  ) {
    const now = new Date().toISOString();
    const complete = (id: string) => {
      phases = phases.map((phase) => (phase.id === id ? { ...phase, completedAt: now } : phase));
    };
    if (pathname.endsWith("/flow")) return json(flowOf(pathname.split("/")[2]!));
    if (/activit|upcoming/.test(pathname)) return handlePhaseActivities(pathname, searchParams);
    if (method === "GET") return json(phases.map(withCounts));
    if (pathname === "/phases") {
      const active = phases.find(({ completedAt }) => completedAt === null);
      if (active) complete(active.id);
      const created = phaseWith({ id: crypto.randomUUID(), name: body!.name, startedAt: now });
      phases = [created, ...phases];
      return json(created, 201);
    }

    const [, , id, action] = pathname.split("/");
    if (action === "completion") complete(id!);
    else {
      phases = phases.map((phase) => (phase.id === id ? { ...phase, name: body!.name } : phase));
    }
    return json(withCounts(phases.find((phase) => phase.id === id)!));
  }

  function listJobs(searchParams: URLSearchParams) {
    const status = searchParams.get("status");
    const search = searchParams.get("search")?.toLowerCase() ?? "";
    const matches = pinnedFirst(jobs)
      .map(withStatus)
      .filter(isInPhase(searchParams))
      .filter((job) => !status || job.status === status)
      .filter((job) => `${job.company} ${job.position}`.toLowerCase().includes(search));
    const limit = Number(searchParams.get("limit") ?? fakePageSize);
    const { pageItems, nextCursor } = page(matches, searchParams.get("cursor"), limit);
    return {
      items: pageItems.map(({ id, company, position, status, isNew, pinned, createdAt }) => ({
        id,
        company,
        position,
        status,
        isNew,
        pinned,
        createdAt,
      })),
      nextCursor,
    };
  }

  function listApplications(searchParams: URLSearchParams) {
    const status = searchParams.get("status");
    const matches = pinnedFirst(applications.map(withDerivedFields))
      .filter(isInPhase(searchParams))
      .filter((application) => !status || application.status === status);
    const { pageItems, nextCursor } = page(matches, searchParams.get("cursor"), fakePageSize);
    return {
      items: pageItems.map(({ id, company, position, status, isNew, pinned, createdAt }) => ({
        id,
        company,
        position,
        status,
        isNew,
        pinned,
        createdAt,
      })),
      nextCursor,
    };
  }

  function handleJobs(
    method: string,
    pathname: string,
    searchParams: URLSearchParams,
    body: RecordedRequest["body"],
  ) {
    const now = new Date().toISOString();
    if (pathname === "/jobs" && method === "GET") return json(listJobs(searchParams));
    if (pathname === "/jobs/status-counts") {
      return json(countByStatus(jobs.filter(isInPhase(searchParams)).map(withStatus), jobStatuses));
    }
    if (pathname === "/jobs" && method === "POST") {
      const created: Job = {
        ...body!,
        id: crypto.randomUUID(),
        phaseId: activePhaseId,
        status: "open",
        isNew: false,
        pinned: false,
        application: null,
        createdAt: now,
        updatedAt: now,
      };
      jobs = [created, ...jobs];
      return json(created, 201);
    }

    const [, id, action] = pathname.match(/^\/jobs\/([^/]+)(?:\/(.+))?$/) ?? [];
    const job = jobs.find((current) => current.id === id);
    if (!job) return json({ error: "Not Found" }, 404);
    if (method === "GET") return json(withStatus(job));
    if (action) {
      const change = action === "view" ? { isNew: false } : { pinned: body!.pinned };
      jobs = jobs.map((current) => (current.id === id ? { ...current, ...change } : current));
      return new Response(null, { status: 204 });
    }
    if (withStatus(job).application) return json({ error: "applied" }, 409);
    if (method === "PUT") {
      const updated = { ...job, ...body!, updatedAt: now };
      jobs = jobs.map((current) => (current.id === id ? updated : current));
      return json(withStatus(updated));
    }
    jobs = jobs.filter((current) => current.id !== id);
    return new Response(null, { status: 204 });
  }

  function handleApplications(
    method: string,
    pathname: string,
    searchParams: URLSearchParams,
    body: RecordedRequest["body"],
  ) {
    const now = new Date().toISOString();
    if (pathname === "/applications" && method === "GET") {
      return json(listApplications(searchParams));
    }
    if (pathname === "/applications/status-counts") {
      return json(
        countByStatus(
          applications.filter(isInPhase(searchParams)).map(withDerivedFields),
          applicationStatuses,
        ),
      );
    }
    if (pathname === "/applications" && method === "POST") {
      const job = jobs.find((current) => current.id === body!.jobId);
      if (!job) return json({ error: "Not Found" }, 404);
      const { terms, notes } = body!.activity;
      const created = applicationFor(job, {
        ...terms,
        position: terms?.position ?? job.position,
        notes,
        createdAt: now,
        updatedAt: now,
      });
      applications = [created, ...applications];
      activities.set(created.id, [activityWith(body!.activity)]);
      return json(withDerivedFields(created), 201);
    }

    const [, id, action] = pathname.match(/^\/applications\/([^/]+)(?:\/(.+))?$/) ?? [];
    const application = applications.find((current) => current.id === id);
    if (!application) return json({ error: "Not Found" }, 404);
    if (action?.startsWith("activities")) return handleActivities(method, action, id!, body);
    if (method === "GET") return json(withDerivedFields(application));
    if (action) {
      const change = action === "view" ? { isNew: false } : { pinned: body!.pinned };
      applications = applications.map((current) =>
        current.id === id ? { ...current, ...change } : current,
      );
      return new Response(null, { status: 204 });
    }
    if (method === "PUT") {
      const updated = { ...application, ...body!, updatedAt: now };
      applications = applications.map((current) => (current.id === id ? updated : current));
      reviewTermsOfChangedDetails(application, updated);
      return json(withDerivedFields(updated));
    }
    applications = applications.filter((current) => current.id !== id);
    return new Response(null, { status: 204 });
  }

  function activitiesOf(applicationId: string) {
    return (activities.get(applicationId) ?? []).toSorted((a, b) =>
      b.occurredAt.localeCompare(a.occurredAt),
    );
  }

  function withDerivedFields(application: Application): Application {
    const current = activitiesOf(application.id);
    const submissions = current.filter(({ type }) => type === "applicationSubmitted");
    return {
      ...application,
      status: applicationStatusOf(current.map(({ type }) => type)),
      appliedAt: submissions.at(-1)?.occurredAt ?? null,
    };
  }

  function reviewTermsOfChangedDetails(previous: Application, next: Application) {
    const isChanged = (field: string) =>
      JSON.stringify(previous[field as keyof Application]) !==
      JSON.stringify(next[field as keyof Application]);
    activities.set(
      previous.id,
      activitiesOf(previous.id).map((activity) =>
        Object.entries(activity.terms ?? {}).some(
          ([field, value]) => isSpecifiedDetail(value) && isChanged(field),
        )
          ? { ...activity, detailsReviewed: true }
          : activity,
      ),
    );
  }

  function fillEmptyDetails(
    applicationId: string,
    terms: Activity["terms"],
    previousTerms: Activity["terms"] = null,
  ) {
    if (!terms) return;
    const { position: _position, ...detailTerms } = terms;
    applications = applications.map((application) =>
      application.id === applicationId
        ? {
            ...application,
            ...Object.fromEntries(
              Object.entries(detailTerms).filter(
                ([field, value]) =>
                  isSpecifiedDetail(value) &&
                  !isSpecifiedDetail(application[field as keyof Application]) &&
                  JSON.stringify(value) !==
                    JSON.stringify(previousTerms?.[field as keyof typeof previousTerms]),
              ),
            ),
          }
        : application,
    );
  }

  function handleActivities(
    method: string,
    action: string,
    applicationId: string,
    body: RecordedRequest["body"],
  ) {
    const now = new Date().toISOString();
    const current = activitiesOf(applicationId);
    const [, activityId, activityAction] = action.split("/");
    if (method === "GET") return json(current);
    if (method === "POST") {
      const created = activityWith({ ...body!, createdAt: now, updatedAt: now });
      activities.set(applicationId, [...current, created]);
      fillEmptyDetails(applicationId, created.terms);
      return json(created, 201);
    }
    const activity = current.find(({ id }) => id === activityId);
    if (!activity) return json({ error: "Not Found" }, 404);
    if (activityAction === "details-review") {
      activities.set(
        applicationId,
        current.map((other) =>
          other.id === activityId ? { ...other, detailsReviewed: true } : other,
        ),
      );
      return new Response(null, { status: 204 });
    }
    if (method === "PUT") {
      const termsChanged = JSON.stringify(activity.terms) !== JSON.stringify(body!.terms);
      const updated = {
        ...activity,
        ...body!,
        detailsReviewed: activity.detailsReviewed && !termsChanged,
        updatedAt: now,
      };
      fillEmptyDetails(applicationId, updated.terms, activity.terms);
      activities.set(
        applicationId,
        current.map((other) => (other.id === activityId ? updated : other)),
      );
      return json(updated);
    }
    activities.set(
      applicationId,
      current.filter(({ id }) => id !== activityId),
    );
    return new Response(null, { status: 204 });
  }

  const files = new Map<string, Blob>();
  const stashRequests: { method: string; fileId: string }[] = [];
  let stashFailure: number | null = null;

  async function handleStash(url: string, init?: RequestInit) {
    const method = init?.method ?? "GET";
    const fileId = url.split("/").at(-1)!;
    stashRequests.push({ method, fileId });
    if (method === "POST") await holds.get("STASH");
    if (stashFailure) return new Response(null, { status: stashFailure });
    if (method === "POST") {
      files.set(fileId, (init!.body as FormData).get("file") as File);
      return new Response(null, { status: 201 });
    }
    const file = files.get(fileId);
    if (!file) return new Response(null, { status: 404 });
    if (method === "GET") return new Response(file);
    files.delete(fileId);
    return new Response(null, { status: 204 });
  }

  async function handle(url: string, init?: RequestInit): Promise<Response> {
    if (url.startsWith(import.meta.env.VITE_STASH_URL)) return handleStash(url, init);
    const method = init?.method ?? "GET";
    const path = url.replace(import.meta.env.VITE_API_URL, "");
    const { pathname, searchParams } = new URL(path, location.origin);
    // The navigation asks for the mailbox on every page.
    if (pathname === "/mail/account") return json(null);
    // The sidebar asks for the phases on every page as well.
    const isPhaseList = pathname === "/phases" && method === "GET";
    if (isPhaseList && phasesFail) return new Response(null, { status: 500 });
    if (isPhaseList) return handlePhases(method, pathname, searchParams);
    const body = typeof init?.body === "string" ? JSON.parse(init.body) : undefined;
    requests.push({ method, path, body });
    await holds.get(method);

    const failure = failures.get(method);
    if (failure && pathname.endsWith(failure.pathSuffix)) {
      return json(failure.error ? { error: failure.error } : null, failure.status);
    }

    if (pathname.startsWith("/phases")) return handlePhases(method, pathname, searchParams, body);
    return pathname.startsWith("/applications")
      ? handleApplications(method, pathname, searchParams, body)
      : handleJobs(method, pathname, searchParams, body);
  }

  vi.stubGlobal(
    "fetch",
    vi.fn((url: string, init?: RequestInit) => handle(url, init)),
  );

  return {
    requests,
    files,
    stashRequests,
    failStashWith: (status: number) => (stashFailure = status),
    requestsWith: (method: string) => requests.filter((request) => request.method === method),
    failWith: (method: string, status: number, pathSuffix = "", error?: string) =>
      failures.set(method, { status, pathSuffix, error }),
    failPhases: () => (phasesFail = true),
    recover: () => {
      failures.clear();
      phasesFail = false;
    },
    holdResponses: (method: string) => {
      let release = () => {};
      holds.set(method, new Promise<void>((resolve) => (release = resolve)));
      return release;
    },
  };
}
