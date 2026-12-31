import { applicationStatusOf, type Activity } from "@appligator/shared";
import { openActivities } from "./activityRelevance.ts";

type NextStepKind = "offer" | "upcomingInterview" | "pastInterview" | "task" | "documents";

export interface NextStep {
  kind: NextStepKind;
  timing: "undated" | "due" | "overdue";
  activity: Activity;
}

function endOfDay(isoDate: string) {
  return new Date(`${isoDate}T23:59:59.999`);
}

function dueTimeOf({ appointmentAt, dueDate, responseDeadline }: Activity) {
  if (appointmentAt) return new Date(appointmentAt).getTime();
  const deadline = responseDeadline ?? dueDate;
  return deadline ? endOfDay(deadline).getTime() : null;
}

function timingOf(activity: Activity, now: Date): NextStep["timing"] {
  const dueTime = dueTimeOf(activity);
  if (dueTime === null) return "undated";
  return dueTime < now.getTime() ? "overdue" : "due";
}

function kindOf({ type }: Activity, timing: NextStep["timing"]): NextStepKind | null {
  switch (type) {
    case "offerReceived":
      return "offer";
    case "interviewScheduled":
      return timing === "overdue" ? "pastInterview" : "upcomingInterview";
    case "taskReceived":
      return "task";
    case "documentsRequested":
      return "documents";
    default:
      return null;
  }
}

function compareDueTimes(first: Activity, second: Activity) {
  const firstTime = dueTimeOf(first) ?? Number.MAX_SAFE_INTEGER;
  const secondTime = dueTimeOf(second) ?? Number.MAX_SAFE_INTEGER;
  return firstTime - secondTime;
}

export function nextStepOf(activitiesLatestFirst: Activity[], now = new Date()): NextStep | null {
  if (applicationStatusOf(activitiesLatestFirst.map(({ type }) => type)) === "paused") return null;

  const open = openActivities(activitiesLatestFirst.toReversed());
  // A counteroffer puts all earlier offers on hold until the company responds.
  const latestNegotiation = open.findLast(
    ({ type }) => type === "offerReceived" || type === "counterOfferSubmitted",
  );
  const activity =
    latestNegotiation?.type === "offerReceived"
      ? latestNegotiation
      : open
          .filter(({ type }) => type !== "offerReceived" && type !== "counterOfferSubmitted")
          .toSorted(compareDueTimes)[0];
  if (!activity) return null;

  const timing = timingOf(activity, now);
  const kind = kindOf(activity, timing);
  return kind && { kind, timing, activity };
}
