import type { ActivityType } from "@appligator/shared";
import { expect, test } from "vite-plus/test";
import { activityWith } from "../testing/fakeApi.ts";
import { nextStepOf } from "./nextStep.ts";

const now = new Date(2026, 9, 28, 12, 0);

const offer = activityWith({ type: "offerReceived", responseDeadline: "2026-11-30" });
const task = activityWith({ type: "taskReceived", dueDate: "2026-11-09" });
const documents = activityWith({ type: "documentsRequested" });
const upcomingInterview = activityWith({
  type: "interviewScheduled",
  appointmentAt: new Date(2026, 9, 28, 14, 0).toISOString(),
});
const pastInterview = activityWith({
  type: "interviewScheduled",
  appointmentAt: new Date(2026, 9, 28, 10, 0).toISOString(),
});

function followUp(type: ActivityType) {
  return activityWith({ type });
}

test("has no next step without open activities", () => {
  expect(nextStepOf([], now)).toBeNull();
  expect(nextStepOf([followUp("applicationSubmitted")], now)).toBeNull();
  expect(nextStepOf([followUp("taskSubmitted"), task], now)).toBeNull();
});

test.each([
  ["an offer", offer, "offer", "due"],
  ["a task", task, "task", "due"],
  ["requested documents", documents, "documents", "undated"],
  ["an interview later today", upcomingInterview, "upcomingInterview", "due"],
  ["an interview earlier today", pastInterview, "pastInterview", "overdue"],
  [
    "an interview without an appointment",
    followUp("interviewScheduled"),
    "upcomingInterview",
    "undated",
  ],
])("recognizes %s", (_, activity, kind, timing) => {
  expect(nextStepOf([activity], now)).toEqual({ kind, timing, activity });
});

test.each([
  ["on the last day", "2026-10-28", "due"],
  ["on the day after", "2026-10-27", "overdue"],
])("treats a deadline %s correctly", (_, dueDate, timing) => {
  expect(nextStepOf([activityWith({ type: "taskReceived", dueDate })], now)?.timing).toBe(timing);
});

test("prefers an open offer over earlier deadlines", () => {
  expect(nextStepOf([task, offer, upcomingInterview], now)?.activity).toBe(offer);
});

test("prefers the nearest date and puts undated activities last", () => {
  expect(nextStepOf([documents, task, upcomingInterview], now)?.activity).toBe(upcomingInterview);
  expect(nextStepOf([documents, task], now)?.activity).toBe(task);
});

test("waits for the company after a counteroffer", () => {
  const improvedOffer = activityWith({ type: "offerReceived" });
  const counterOffer = followUp("counterOfferSubmitted");

  expect(nextStepOf([counterOffer, offer], now)).toBeNull();
  expect(nextStepOf([counterOffer, improvedOffer, offer], now)).toBeNull();
  expect(nextStepOf([counterOffer, offer, task], now)?.activity).toBe(task);
  expect(nextStepOf([improvedOffer, counterOffer, offer], now)?.activity).toBe(improvedOffer);
});

test("has no next step while the application is paused or after it ended", () => {
  expect(nextStepOf([followUp("applicationPaused"), task], now)).toBeNull();
  expect(nextStepOf([followUp("rejectionReceived"), task], now)).toBeNull();
});
