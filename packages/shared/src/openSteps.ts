import { applicationStatusOf, type Activity, type ActivityType } from "./activity.ts";

export const followUps: Partial<Record<ActivityType, ActivityType[]>> = {
  interviewScheduled: ["interviewHeld"],
  taskReceived: ["taskSubmitted"],
  documentsRequested: ["documentsSubmitted"],
  offerReceived: ["offerAccepted", "offerDeclined", "counterOfferSubmitted"],
  counterOfferSubmitted: ["offerReceived", "offerAccepted", "offerDeclined"],
};

const endings = new Set<ActivityType>([
  "offerAccepted",
  "offerDeclined",
  "rejectionReceived",
  "applicationWithdrawn",
  "noResponse",
]);

/**
 * Activities that wait for a follow-up stay open until one follows, e.g. a scheduled interview
 * until it is held, even if other activities happen in between. Each follow-up closes the oldest
 * matching open activity, and the end of the application process closes all of them.
 */
export function openActivities<Entry extends { type: ActivityType }>(entriesOldestFirst: Entry[]) {
  let open: Entry[] = [];

  for (const entry of entriesOldestFirst) {
    const { type } = entry;
    if (endings.has(type)) {
      open = [];
      continue;
    }
    const closed = open.findIndex((openEntry) => followUps[openEntry.type]?.includes(type));
    if (closed !== -1) open = open.toSpliced(closed, 1);
    if (followUps[type]) open.push(entry);
  }

  return open;
}

type StepActivity = Pick<
  Activity,
  "id" | "type" | "occurredAt" | "appointmentAt" | "dueDate" | "responseDeadline"
>;

/** The activities of an application the user still has to act on. */
export function openStepsOf<Entry extends Pick<Activity, "type">>(activitiesLatestFirst: Entry[]) {
  if (applicationStatusOf(activitiesLatestFirst.map(({ type }) => type)) === "paused") return [];

  const open = openActivities(activitiesLatestFirst.toReversed());
  // A counteroffer puts all earlier offers on hold until the company responds.
  const latestNegotiation = open.findLast(
    ({ type }) => type === "offerReceived" || type === "counterOfferSubmitted",
  );
  return open.filter(
    (entry) =>
      entry.type !== "counterOfferSubmitted" &&
      (entry.type !== "offerReceived" || entry === latestNegotiation),
  );
}

const endOfDay = "24:00:00";
const undated = "9999";

function localDateTime(date: Date, timeZone: string) {
  // Swedish dates have the ISO format.
  return date.toLocaleString("sv-SE", { timeZone });
}

function localDate(date: Date, timeZone: string) {
  return localDateTime(date, timeZone).slice(0, "YYYY-MM-DD".length);
}

function dueAtOf({ appointmentAt, dueDate, responseDeadline }: StepActivity, timeZone: string) {
  if (appointmentAt) return localDateTime(new Date(appointmentAt), timeZone);
  const deadline = responseDeadline ?? dueDate;
  return deadline ? `${deadline} ${endOfDay}` : undated;
}

/**
 * The open steps of several applications: overdue ones first, then the next ones, then those
 * without a date. The sort key is unique and marks the position in the list.
 */
export function upcomingStepsOf<Entry extends StepActivity & { application: { id: string } }>(
  activitiesLatestFirst: Entry[],
  timeZone: string,
) {
  const byApplication = new Map<string, Entry[]>();
  for (const activity of activitiesLatestFirst) {
    const { id } = activity.application;
    byApplication.set(id, [...(byApplication.get(id) ?? []), activity]);
  }

  return [...byApplication.values()]
    .flatMap((activities) => openStepsOf(activities))
    .map((activity) => {
      const dueAt = dueAtOf(activity, timeZone);
      return {
        activity,
        dueDate: dueAt === undated ? null : dueAt.slice(0, "YYYY-MM-DD".length),
        sortKey: [dueAt, activity.occurredAt, activity.id].join("|"),
      };
    })
    .toSorted((first, second) => (first.sortKey < second.sortKey ? -1 : 1));
}

const upcomingDayCount = 7;

/** The next days with the types of the steps that are due, starting today. */
export function upcomingDaysOf(
  steps: ReturnType<typeof upcomingStepsOf>,
  timeZone: string,
  now = new Date(),
) {
  const today = new Date(`${localDate(now, timeZone)}T00:00:00.000Z`);
  return Array.from({ length: upcomingDayCount }, (_, index) => {
    const day = new Date(today);
    day.setUTCDate(day.getUTCDate() + index);
    const date = localDate(day, "UTC");
    const types = steps
      .filter(({ dueDate }) => dueDate === date)
      .map(({ activity }) => activity.type);
    return { date, types };
  });
}
