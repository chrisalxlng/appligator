import { expect, test } from "vite-plus/test";
import type { PhaseActivity } from "./phase.ts";
import { upcomingDaysOf, upcomingStepsOf } from "./openSteps.ts";

const timeZone = "Europe/Berlin";

function activityOf(company: string, overrides: Partial<PhaseActivity>): PhaseActivity {
  return {
    id: crypto.randomUUID(),
    type: "applicationSubmitted",
    occurredAt: "2026-10-01T09:00:00.000Z",
    appointmentAt: null,
    dueDate: null,
    responseDeadline: null,
    application: { id: company, company, position: "Developer" },
    ...overrides,
  };
}

test("collects the open steps of all applications in the order they are due", () => {
  const steps = upcomingStepsOf(
    [
      activityOf("Undated", { type: "documentsRequested" }),
      activityOf("Later", { type: "offerReceived", responseDeadline: "2026-11-05" }),
      activityOf("Soon", { type: "taskReceived", dueDate: "2026-11-02" }),
      activityOf("Overdue", { type: "taskReceived", dueDate: "2026-10-20" }),
      activityOf("Soon", { type: "interviewScheduled", appointmentAt: "2026-11-02T10:00:00.000Z" }),
    ],
    timeZone,
  );

  expect(steps.map(({ activity }) => [activity.application.company, activity.type])).toEqual([
    ["Overdue", "taskReceived"],
    ["Soon", "interviewScheduled"],
    ["Soon", "taskReceived"],
    ["Later", "offerReceived"],
    ["Undated", "documentsRequested"],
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
      timeZone,
    ),
  ).toEqual([]);
});

test("only the latest offer is open, and none while a counteroffer waits for a response", () => {
  const offers = [
    activityOf("Acme", { type: "offerReceived", responseDeadline: "2026-11-09" }),
    activityOf("Acme", { type: "offerReceived", responseDeadline: "2026-11-05" }),
  ];
  const counterOffer = activityOf("Acme", { type: "counterOfferSubmitted" });

  expect(upcomingStepsOf(offers, timeZone).map(({ dueDate }) => dueDate)).toEqual(["2026-11-09"]);
  expect(upcomingStepsOf([counterOffer, ...offers], timeZone)).toEqual([]);
});

test("assigns the steps to the next seven days in the time zone of the user", () => {
  const steps = upcomingStepsOf(
    [
      activityOf("Late", {
        type: "interviewScheduled",
        appointmentAt: "2026-10-29T23:30:00.000Z",
      }),
      activityOf("Today", { type: "taskReceived", dueDate: "2026-10-29" }),
      activityOf("Next week", { type: "taskReceived", dueDate: "2026-11-05" }),
    ],
    timeZone,
  );

  const days = upcomingDaysOf(steps, timeZone, new Date("2026-10-28T23:30:00.000Z"));

  expect(days.map(({ date }) => date)).toEqual([
    "2026-10-29",
    "2026-10-30",
    "2026-10-31",
    "2026-11-01",
    "2026-11-02",
    "2026-11-03",
    "2026-11-04",
  ]);
  expect(days.map(({ types }) => types.length)).toEqual([1, 1, 0, 0, 0, 0, 0]);
  expect(days[1]!.types).toEqual(["interviewScheduled"]);
});
