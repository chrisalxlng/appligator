import { z } from "zod";
import { jobDetailsSchema, jobLimits, requiredText } from "./job.ts";
import type { ApplicationStatus } from "./status.ts";

export const activityTypes = [
  "applicationSubmitted",
  "receiptConfirmed",
  "interviewScheduled",
  "interviewHeld",
  "taskReceived",
  "taskSubmitted",
  "documentsRequested",
  "documentsSubmitted",
  "statusInquired",
  "offerReceived",
  "counterOfferSubmitted",
  "offerAccepted",
  "offerDeclined",
  "rejectionReceived",
  "applicationWithdrawn",
  "noResponse",
  "applicationPaused",
  "other",
] as const;

const activityFields = ["terms", "appointmentAt", "dueDate", "responseDeadline"] as const;

export const activityTypeFields: Record<ActivityType, readonly ActivityField[]> = {
  applicationSubmitted: ["terms"],
  receiptConfirmed: [],
  interviewScheduled: ["appointmentAt"],
  interviewHeld: ["terms"],
  taskReceived: ["dueDate"],
  taskSubmitted: [],
  documentsRequested: [],
  documentsSubmitted: [],
  statusInquired: [],
  offerReceived: ["terms", "responseDeadline"],
  counterOfferSubmitted: ["terms"],
  offerAccepted: [],
  offerDeclined: [],
  rejectionReceived: [],
  applicationWithdrawn: [],
  noResponse: [],
  applicationPaused: [],
  other: [],
};

// Other activities, e.g. a status inquiry, leave the status as it is.
const activityStatuses: Partial<Record<ActivityType, ApplicationStatus>> = {
  applicationSubmitted: "applied",
  receiptConfirmed: "applied",
  interviewScheduled: "interviewing",
  interviewHeld: "interviewing",
  taskReceived: "interviewing",
  taskSubmitted: "interviewing",
  offerReceived: "offer",
  counterOfferSubmitted: "offer",
  offerAccepted: "accepted",
  offerDeclined: "declined",
  rejectionReceived: "rejected",
  applicationWithdrawn: "withdrawn",
  noResponse: "noResponse",
  applicationPaused: "paused",
};

export function activityStatusOf(type: ActivityType) {
  return activityStatuses[type];
}

export function applicationStatusOf(typesLatestFirst: ActivityType[]): ApplicationStatus {
  for (const type of typesLatestFirst) {
    const status = activityStatuses[type];
    if (status) return status;
  }
  return "applied";
}

export const activityLimits = {
  attachments: 20,
  emailHeaderLength: 1_000,
  emailBodyLength: 100_000,
  fileNameLength: 255,
};

export const activityTermsSchema = jobDetailsSchema.omit({ notes: true }).extend({
  position: requiredText.nullable(),
});

const linkAttachmentSchema = z.object({
  kind: z.literal("link"),
  url: z.url({ protocol: /^https?$/ }).max(jobLimits.linkLength),
  title: z.string().trim().max(jobLimits.textLength),
});

const emailAttachmentSchema = z.object({
  kind: z.literal("email"),
  subject: z.string().trim().max(activityLimits.emailHeaderLength),
  from: z.string().trim().max(activityLimits.emailHeaderLength),
  to: z.string().trim().max(activityLimits.emailHeaderLength).default(""),
  sentAt: z.iso.datetime().nullable(),
  body: z.string().max(activityLimits.emailBodyLength),
});

const fileAttachmentSchema = z.object({
  kind: z.literal("file"),
  fileId: z.uuid(),
  title: z.string().trim().max(jobLimits.textLength),
  name: z.string().trim().min(1).max(activityLimits.fileNameLength),
  mimeType: z.string().max(activityLimits.fileNameLength),
});

const attachmentSchema = z.discriminatedUnion("kind", [
  linkAttachmentSchema,
  emailAttachmentSchema,
  fileAttachmentSchema,
]);

export const activityInputSchema = z
  .object({
    type: z.enum(activityTypes),
    occurredAt: z.iso.datetime(),
    terms: activityTermsSchema.nullable(),
    appointmentAt: z.iso.datetime().nullable(),
    dueDate: z.iso.date().nullable(),
    responseDeadline: z.iso.date().nullable(),
    notes: z.string().max(jobLimits.notesLength),
    attachments: z.array(attachmentSchema).max(activityLimits.attachments),
  })
  .refine(
    (activity) =>
      activityFields.every(
        (field) => activityTypeFields[activity.type].includes(field) || activity[field] === null,
      ),
    { message: "The activity type does not have this field" },
  );

export const activitySchema = activityInputSchema.safeExtend({
  id: z.uuid(),
  detailsReviewed: z.boolean(),
  automatic: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export function isSpecifiedDetail(value: unknown) {
  return value !== null && value !== undefined && !(Array.isArray(value) && value.length === 0);
}

export const activityListSchema = z.array(activitySchema);

export type ActivityType = (typeof activityTypes)[number];
type ActivityField = (typeof activityFields)[number];
export type ActivityTerms = z.infer<typeof activityTermsSchema>;
export type Attachment = z.infer<typeof attachmentSchema>;
export type ActivityInput = z.infer<typeof activityInputSchema>;
export type Activity = z.infer<typeof activitySchema>;
