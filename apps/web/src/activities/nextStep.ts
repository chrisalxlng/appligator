import { openStepsOf, type Activity } from "@appligator/shared";

type NextStepKind = "offer" | "upcomingInterview" | "pastInterview" | "task" | "documents";

type StepActivity = Pick<Activity, "type" | "appointmentAt" | "dueDate" | "responseDeadline">;

export interface NextStep<Entry extends StepActivity = Activity> {
  kind: NextStepKind;
  timing: "undated" | "due" | "overdue";
  activity: Entry;
}

function endOfDay(isoDate: string) {
  return new Date(`${isoDate}T23:59:59.999`);
}

export function dueTimeOf({ appointmentAt, dueDate, responseDeadline }: StepActivity) {
  if (appointmentAt) return new Date(appointmentAt).getTime();
  const deadline = responseDeadline ?? dueDate;
  return deadline ? endOfDay(deadline).getTime() : null;
}

function timingOf(activity: StepActivity, now: Date): NextStep["timing"] {
  const dueTime = dueTimeOf(activity);
  if (dueTime === null) return "undated";
  return dueTime < now.getTime() ? "overdue" : "due";
}

function kindOf({ type }: StepActivity, timing: NextStep["timing"]): NextStepKind | null {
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

function compareDueTimes(first: StepActivity, second: StepActivity) {
  const firstTime = dueTimeOf(first) ?? Number.MAX_SAFE_INTEGER;
  const secondTime = dueTimeOf(second) ?? Number.MAX_SAFE_INTEGER;
  return firstTime - secondTime;
}

export function toStep<Entry extends StepActivity>(
  activity: Entry,
  now = new Date(),
): NextStep<Entry> | null {
  const timing = timingOf(activity, now);
  const kind = kindOf(activity, timing);
  return kind && { kind, timing, activity };
}

export function nextStepOf(activitiesLatestFirst: Activity[], now = new Date()): NextStep | null {
  const open = openStepsOf(activitiesLatestFirst);
  const activity =
    open.find(({ type }) => type === "offerReceived") ?? open.toSorted(compareDueTimes)[0];
  return activity ? toStep(activity, now) : null;
}
