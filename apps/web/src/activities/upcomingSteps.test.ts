import type { PhaseActivity } from "@appligator/shared";
import { expect, test } from "vite-plus/test";
import { activityWith } from "../testing/fakeApi.ts";
import { isDueOn, upcomingStepsOf } from "./upcomingSteps.ts";

const now = new Date(2026, 9, 28, 12, 0);

function activityOf(company: string, overrides: Partial<PhaseActivity>): PhaseActivity {
  const { id, type, occurredAt, appointmentAt, dueDate, responseDeadline } =
    activityWith(overrides);
  const application = { id: company, company, position: "Developer" };
  return { id, type, occurredAt, appointmentAt, dueDate, responseDeadline, application };
}

test("collects the open steps of all applications in the order they are due", () => {
  const steps = upcomingStepsOf(
    [
      activityOf("Undated", { type: "documentsRequested" }),
      activityOf("Later", { type: "offerReceived", responseDeadline: "2026-11-05" }),
      activityOf("Soon", { type: "taskReceived", dueDate: "2026-10-29" }),
      activityOf("Overdue", { type: "taskReceived", dueDate: "2026-10-20" }),
      activityOf("Soon", { type: "interviewScheduled", appointmentAt: "2026-11-02T10:00:00.000Z" }),
    ],
    now,
  );

  expect(
    steps.map(({ activity, kind, timing }) => [activity.application.company, kind, timing]),
  ).toEqual([
    ["Overdue", "task", "overdue"],
    ["Soon", "task", "due"],
    ["Soon", "upcomingInterview", "due"],
    ["Later", "offer", "due"],
    ["Undated", "documents", "undated"],
  ]);
});

test("ignores steps that are done and applications that ended or are paused", () => {
  const task = { type: "taskReceived", dueDate: "2026-10-29" } as const;

  expect(
    upcomingStepsOf(
      [
        activityOf("Done", { type: "taskSubmitted" }),
        activityOf("Done", task),
        activityOf("Ended", { type: "rejectionReceived" }),
        activityOf("Ended", task),
        activityOf("Paused", { type: "applicationPaused" }),
        activityOf("Paused", task),
      ],
      now,
    ),
  ).toEqual([]);
});

test("a step is due on the local day of its deadline", () => {
  const [step] = upcomingStepsOf(
    [activityOf("Acme", { type: "taskReceived", dueDate: "2026-10-29" })],
    now,
  );

  expect(isDueOn(step!, new Date(2026, 9, 29))).toBe(true);
  expect(isDueOn(step!, new Date(2026, 9, 30))).toBe(false);
});
