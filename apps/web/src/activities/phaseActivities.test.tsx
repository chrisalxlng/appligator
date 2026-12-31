import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vite-plus/test";
import {
  activityWith,
  applicationFor,
  createFakeApi,
  jobFixture,
  jobWith,
  phaseWith,
} from "../testing/fakeApi.ts";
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
  return within(region)
    .getAllByRole("listitem")
    .map((item) => item.textContent);
}

test("lists overdue steps before upcoming ones, and the latest activities", async () => {
  createApi();
  renderApp("/");

  const upcoming = await findEntries("Upcoming activities");
  expect(upcoming).toHaveLength(2);
  expect(upcoming[0]).toMatch(/ • GlobexSubmission: Task.*Overdue$/);
  expect(upcoming[1]).toMatch(/Appointment: Interview.*, 2:00\sPM$/);

  const recent = await findEntries("Recent activities");
  expect(recent).toHaveLength(4);
  expect(recent[0]).toMatch(/YesterdayInterview scheduled$/);
});

test("filters the upcoming steps by day", async () => {
  createApi();
  renderApp("/");
  const days = await screen.findByRole("group", { name: "Filter by day" });
  const [today, tomorrow] = within(days).getAllByRole("button");
  expect(today).toBeDisabled();

  await userEvent.click(tomorrow!);
  expect(await findEntries("Upcoming activities")).toHaveLength(1);

  await userEvent.click(tomorrow!);
  expect(await findEntries("Upcoming activities")).toHaveLength(2);
});

test("opens the application of an activity", async () => {
  createApi();
  const router = renderApp("/");

  await userEvent.click(await screen.findByRole("link", { name: /Submission: Task/ }));

  expect(router.state.location.pathname).toBe(`/applications/${second.id}`);
});

test("shows all activities on a page of their own that can be filtered", async () => {
  createApi();
  const router = renderApp("/");

  await userEvent.click(await screen.findByRole("link", { name: "Recent activities: View all" }));

  expect(await screen.findByRole("region", { name: "Past activities" })).toBeVisible();
  expect(screen.queryByRole("region", { name: "Upcoming activities" })).toBeNull();
  expect(screen.getByRole("button", { name: "4 Past" })).toHaveAttribute("aria-pressed", "true");

  await userEvent.click(screen.getByRole("button", { name: /All$/ }));

  expect(await screen.findByRole("region", { name: "Upcoming activities" })).toBeVisible();
  expect(router.state.location.search).toEqual({});
});

test("leaves out the activities on the home page of a completed phase", async () => {
  createApi(phaseWith({ completedAt: "2026-12-01T09:00:00.000Z" }));
  renderApp("/");

  expect(await screen.findByRole("table", { name: "Overview" })).toBeInTheDocument();
  expect(screen.queryByRole("region", { name: "Recent activities" })).toBeNull();
});

test("offers to retry when the activities can't be loaded", async () => {
  const api = createApi();
  api.failWith("GET", 500, "/activities");
  renderApp("/activities");

  expect(await screen.findByText("Activities could not be loaded")).toBeVisible();
  api.recover();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(await findEntries("Past activities")).toHaveLength(4);
});
