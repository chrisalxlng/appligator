import { activityStatusOf, type ActivityType } from "@appligator/shared";
import { applicationStatusTones } from "../applications/useApplicationStatus.ts";

export function activityToneOf(type: ActivityType) {
  const status = activityStatusOf(type);
  return status ? applicationStatusTones[status] : "neutral";
}
