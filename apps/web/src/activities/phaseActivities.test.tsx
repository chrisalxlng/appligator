import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vite-plus/test";
import {
  activityWith,
  applicationFor,
  createFakeApi,
  fakePageSize,
  jobFixture,
  jobWith,
  phaseWith,
} from "../testing/fakeApi.ts";
import { scrollObservedElementsIntoView } from "../testing/fakeIntersectionObserver.ts";
import { renderApp } from "../testing/renderApp.tsx";

const otherJob = jobWith({ id: crypto.randomUUID(), company: "Globex" });
const first = applicationFor(jobFixture);
const second = applicationFor(otherJob);

function dateIn(days: number) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 14, 0);
}

function isoDateIn(days: number) {
  const date = dateIn(days);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function createApi(phase = phaseWith()) {
  return createFakeApi(
    [jobFixture, otherJob],
    [first, second],
    {
      [first.id]: [
        activityWith(),
        activityWith({
          type: "interviewScheduled",
          occurredAt: dateIn(-1).toISOString(),
          appointmentAt: dateIn(1).toISOString(),
        }),
      ],
      [second.id]: [
        activityWith(),
        activityWith({
          type: "taskReceived",
          occurredAt: dateIn(-9).toISOString(),
          dueDate: isoDateIn(-2),
        }),
      ],
    },
    [phase],
  );
}

async function findEntries(section: string) {
  const region = await screen.findByRole("region", { name: section });
  const entries = await within(region).findAllByRole("listitem");
  return entries.map((item) => item.textContent);
}

test("lists overdue steps before upcoming ones, and the latest activities", async () => {
  createApi();
  renderApp("/app");

  const upcoming = await findEntries("Upcoming activities");
  expect(upcoming).toHaveLength(2);
  expect(upcoming[0]).toMatch(/ • GlobexSubmission: Task.*Overdue$/);
  expect(upcoming[1]).toMatch(/Appointment: Interview.*, 2:00\sPM$/);

  const recent = await findEntries("Recent activities");
  expect(recent).toHaveLength(4);
  expect(recent[0]).toMatch(/YesterdayInterview scheduled$/);
});

test("asks for the result of a past interview and names missing dates", async () => {
  const thirdJob = jobWith({ id: crypto.randomUUID() });
  const fourthJob = jobWith({ id: crypto.randomUUID() });
  const third = applicationFor(thirdJob);
  const fourth = applicationFor(fourthJob);
  createFakeApi([jobFixture, otherJob, thirdJob, fourthJob], [first, second, third, fourth], {
    [first.id]: [
      activityWith({ type: "interviewScheduled", appointmentAt: dateIn(-1).toISOString() }),
    ],
    [second.id]: [activityWith({ type: "interviewScheduled" })],
    [third.id]: [activityWith({ type: "offerReceived" })],
    [fourth.id]: [activityWith({ type: "documentsRequested" })],
  });
  renderApp("/app");

  const upcoming = await findEntries("Upcoming activities");
  expect(upcoming).toHaveLength(4);
  expect(upcoming).toEqual(
    expect.arrayContaining([
      expect.stringMatching(/Result: Interview.*, 2:00\sPM$/),
      expect.stringMatching(/Appointment: InterviewNo appointment$/),
      expect.stringMatching(/Response: OfferNo deadline$/),
      expect.stringMatching(/Submission: Documents$/),
    ]),
  );
});

test("filters the upcoming steps by day", async () => {
  createApi();
  renderApp("/app");
  const days = await screen.findByRole("group", { name: "Filter by day" });
  const [today, tomorrow] = within(days).getAllByRole("button");
  expect(today).toBeDisabled();

  await userEvent.click(tomorrow!);
  await waitFor(async () => expect(await findEntries("Upcoming activities")).toHaveLength(1));

  await userEvent.click(tomorrow!);
  await waitFor(async () => expect(await findEntries("Upcoming activities")).toHaveLength(2));
});

test("opens the application of an activity", async () => {
  createApi();
  const router = renderApp("/app");

  await userEvent.click(await screen.findByRole("link", { name: /Submission: Task/ }));

  expect(router.state.location.pathname).toBe(`/app/applications/${second.id}`);
});

function createApiWithTasks(count: number) {
  const tasks = Array.from({ length: count }, (_, index) =>
    activityWith({
      type: "taskReceived",
      occurredAt: dateIn(-index - 1).toISOString(),
      dueDate: isoDateIn(index),
    }),
  );
  return createFakeApi([jobFixture], [first], { [first.id]: tasks });
}

test("loads only five activities of each kind on the home page", async () => {
  const api = createApiWithTasks(8);
  renderApp("/app");

  expect(await findEntries("Upcoming activities")).toHaveLength(5);
  expect(await findEntries("Recent activities")).toHaveLength(5);
  const lists = api
    .requestsWith("GET")
    .map(({ path }) => path)
    .filter((path) => /\/(upcoming-)?activities\?/.test(path));
  expect(lists).toHaveLength(2);
  for (const path of lists) expect(path).toContain("limit=5");
});

test("shows either the upcoming or the past activities", async () => {
  createApi();
  const router = renderApp("/app/activities");

  expect(await screen.findAllByRole("listitem")).toHaveLength(2);
  const filter = screen.getByRole("group", { name: "Filter by period" });
  expect(within(filter).getAllByRole("button")).toHaveLength(2);
  expect(await screen.findByRole("button", { name: "2 Upcoming" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await userEvent.click(screen.getByRole("button", { name: "4 Past" }));

  await waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(4));
  expect(router.state.location.search).toEqual({ show: "past" });
});

test.each([
  ["upcoming", "No upcoming activities"],
  ["past", "No activities yet"],
])("explains the page without %s activities", async (show, title) => {
  createFakeApi([jobFixture], []);
  renderApp(`/app/activities?show=${show}`);

  expect(await screen.findByRole("heading", { name: title })).toBeVisible();
  expect(screen.getByRole("group", { name: "Filter by period" })).toBeVisible();
});

test("opens the past activities from the home page", async () => {
  createApi();
  renderApp("/app");

  await userEvent.click(await screen.findByRole("link", { name: "Recent activities: Show all" }));

  expect(await screen.findByRole("button", { name: "4 Past" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("starts with the past activities of a completed phase", async () => {
  createApi(phaseWith({ completedAt: "2026-12-01T09:00:00.000Z" }));
  renderApp("/app/activities");

  expect(await screen.findByRole("button", { name: "4 Past" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test.each(["upcoming", "past"])("loads more %s activities while scrolling", async (show) => {
  createApiWithTasks(fakePageSize + 2);
  renderApp(`/app/activities?show=${show}`);
  expect(await screen.findAllByRole("listitem")).toHaveLength(fakePageSize);

  act(() => scrollObservedElementsIntoView());

  await waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(fakePageSize + 2));
});

test("offers to retry when more activities can't be loaded", async () => {
  const api = createApiWithTasks(fakePageSize + 2);
  renderApp("/app/activities?show=past");
  await screen.findAllByRole("listitem");
  api.failWith("GET", 500, "/activities");

  act(() => scrollObservedElementsIntoView());

  expect(await screen.findByText("More activities could not be loaded")).toBeVisible();
  expect(screen.getAllByRole("listitem")).toHaveLength(fakePageSize);
  api.recover();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));

  await waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(fakePageSize + 2));
});

test("leaves out the activities on the home page of a completed phase", async () => {
  createApi(phaseWith({ completedAt: "2026-12-01T09:00:00.000Z" }));
  renderApp("/app");

  expect(await screen.findByRole("table", { name: "Overview" })).toBeInTheDocument();
  expect(screen.queryByRole("region", { name: "Recent activities" })).toBeNull();
});

test("offers to retry when the activities can't be loaded", async () => {
  const api = createApi();
  api.failWith("GET", 500, "/activities");
  renderApp("/app/activities?show=past");

  expect(await screen.findByText("Activities could not be loaded")).toBeVisible();
  api.recover();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(await screen.findAllByRole("listitem")).toHaveLength(4);
});
