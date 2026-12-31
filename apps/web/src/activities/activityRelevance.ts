import { activityTypes, followUps, openActivities, type ActivityType } from "@appligator/shared";

// Ranked after the follow-ups, which therefore do not need to be repeated here.
const successors: Partial<Record<ActivityType, ActivityType[]>> = {
  applicationSubmitted: [
    "receiptConfirmed",
    "interviewScheduled",
    "rejectionReceived",
    "taskReceived",
    "documentsRequested",
  ],
  receiptConfirmed: [
    "interviewScheduled",
    "rejectionReceived",
    "taskReceived",
    "documentsRequested",
    "statusInquired",
  ],
  interviewScheduled: ["taskReceived", "documentsRequested"],
  interviewHeld: [
    "interviewScheduled",
    "offerReceived",
    "rejectionReceived",
    "taskReceived",
    "documentsRequested",
  ],
  taskReceived: ["interviewScheduled"],
  taskSubmitted: ["interviewScheduled", "rejectionReceived", "offerReceived", "statusInquired"],
  documentsSubmitted: ["interviewScheduled", "offerReceived", "rejectionReceived"],
  statusInquired: ["interviewScheduled", "rejectionReceived", "offerReceived", "noResponse"],
  applicationPaused: ["statusInquired", "interviewScheduled", "rejectionReceived"],
};

export function rankActivityTypes(typesLatestFirst: ActivityType[]) {
  const latest = typesLatestFirst[0];
  const openFollowUps = openActivities(typesLatestFirst.toReversed().map((type) => ({ type })))
    .toReversed()
    .flatMap(({ type }) => followUps[type] ?? []);

  return [
    ...new Set([...openFollowUps, ...((latest && successors[latest]) ?? []), ...activityTypes]),
  ];
}
