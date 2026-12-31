import type { PhaseActivity } from "@appligator/shared";
import { daysAgo } from "../details/format.ts";
import { compareDueTimes, dueTimeOf, openStepsOf, type NextStep } from "./nextStep.ts";

export type UpcomingStep = NextStep<PhaseActivity>;

/** Overdue steps come first, then the next ones, then those without a date. */
export function upcomingStepsOf(
  activitiesLatestFirst: PhaseActivity[],
  now = new Date(),
): UpcomingStep[] {
  const byApplication = new Map<string, PhaseActivity[]>();
  for (const activity of activitiesLatestFirst) {
    const { id } = activity.application;
    byApplication.set(id, [...(byApplication.get(id) ?? []), activity]);
  }
  return [...byApplication.values()]
    .flatMap((activities) => openStepsOf(activities, now))
    .toSorted((first, second) => compareDueTimes(first.activity, second.activity));
}

export function isDueOn({ activity }: UpcomingStep, day: Date) {
  const dueTime = dueTimeOf(activity);
  return dueTime !== null && daysAgo(new Date(dueTime).toISOString(), day) === 0;
}
