import { randomUUID } from "node:crypto";
import {
  activityTermsSchema,
  applicationStatusOf,
  attachmentFromMail,
  jobDetailsSchema,
  textToHtml,
  type AiLanguage,
  type ActivityTerms,
  type JobDetails,
} from "@appligator/shared";
import type { Database } from "../db/database.ts";
import {
  activities,
  applications,
  jobs,
  mailAccounts,
  mailMessages,
  phases,
} from "../db/schema.ts";
import { toSalaryColumns } from "../routes/salaryColumns.ts";
import { createDemoCalendar } from "./demoCalendar.ts";
import {
  createDemoContent,
  demoDescription,
  demoMailbox,
  type DemoActivity,
  type DemoJob,
  type DemoMail,
} from "./demoContent.ts";

const noDetails: JobDetails = {
  companyType: null,
  employeeCount: null,
  salary: null,
  bonuses: [],
  benefits: [],
  employmentType: null,
  workModel: null,
  homeOfficePercentage: null,
  workingHours: null,
  locations: [],
  commuteDistance: null,
  commuteDuration: null,
  vacationDays: null,
  startDate: null,
  contractTerm: null,
  probationMonths: null,
  noticePeriod: null,
  notes: "",
};

type DemoMailRow = typeof mailMessages.$inferInsert;

function mailContentOf({ subject, from, to, sentAt, body }: DemoMail) {
  return { subject, from, to, sentAt: sentAt.toISOString(), body: textToHtml(body) };
}

function mailRowOf(
  userId: string,
  mail: DemoMail,
  link: Pick<DemoMailRow, "applicationId" | "activityId" | "suggestion"> = {},
): DemoMailRow {
  return {
    ...link,
    userId,
    messageIdHash: randomUUID(),
    folder: mail.folder,
    status: mail.status,
    content: { ...mailContentOf(mail), attachmentCount: 0 },
    classifiedAt: mail.sentAt,
    createdAt: mail.sentAt,
  };
}

function termsOf(job: DemoJob, details: JobDetails, terms?: Partial<ActivityTerms>) {
  return activityTermsSchema.parse({ ...details, position: job.position, ...terms });
}

interface PhaseContext {
  userId: string;
  phaseId: string;
  isArchived: boolean;
  tasksTitle: string;
}

async function insertJob(tx: Database, job: DemoJob, context: PhaseContext) {
  const { userId, phaseId, tasksTitle } = context;
  const { company, position, pinned, link, applicationDeadline, addedAt } = job;
  const details = jobDetailsSchema.parse({ ...noDetails, ...job });
  const jobId = randomUUID();
  await tx.insert(jobs).values({
    ...toSalaryColumns(details),
    id: jobId,
    userId,
    phaseId,
    company,
    position,
    pinned,
    link,
    applicationDeadline,
    description: demoDescription(job, tasksTitle),
    summary: textToHtml(job.summary),
    viewedAt: job.isNew ? null : addedAt,
    createdAt: addedAt,
    updatedAt: addedAt,
  });
  return { jobId, details };
}

/** Returns the emails that belong to the application. */
async function insertApplication(
  tx: Database,
  job: DemoJob,
  jobActivities: DemoActivity[],
  { jobId, details, userId, isArchived }: PhaseContext & Awaited<ReturnType<typeof insertJob>>,
) {
  const { company, position, pinned, suggestedMail } = job;
  const [submission] = jobActivities;
  const appliedAt = submission!.occurredAt;
  const applicationId = randomUUID();
  await tx.insert(applications).values({
    ...toSalaryColumns({ ...details, ...submission!.terms }),
    id: applicationId,
    userId,
    jobId,
    company,
    position,
    pinned,
    status: applicationStatusOf(jobActivities.map(({ type }) => type).toReversed()),
    viewedAt: job.hasUnviewedActivity ? appliedAt : new Date(),
    createdAt: appliedAt,
    updatedAt: appliedAt,
  });

  const activityRows = jobActivities.map(({ mail, notes = "", terms, ...activity }) => {
    const isSubmission = activity.type === "applicationSubmitted";
    return {
      ...activity,
      id: randomUUID(),
      applicationId,
      terms: isSubmission || terms ? termsOf(job, details, terms) : null,
      detailsReviewed: isSubmission || isArchived,
      automatic: mail?.status === "autoAssigned",
      notes: textToHtml(notes),
      attachments: mail ? [attachmentFromMail(mailContentOf(mail))] : [],
      createdAt: activity.occurredAt,
      updatedAt: activity.occurredAt,
    };
  });
  await tx.insert(activities).values(activityRows);

  const assignedMails = jobActivities.flatMap(({ mail }, index) =>
    mail ? mailRowOf(userId, mail, { applicationId, activityId: activityRows[index]!.id }) : [],
  );
  if (!suggestedMail) return assignedMails;

  const suggestion = { ...suggestedMail.suggestion, applicationId };
  return [...assignedMails, mailRowOf(userId, suggestedMail, { suggestion })];
}

export async function insertDemoData(tx: Database, userId: string, language: AiLanguage) {
  const now = new Date();
  const content = createDemoContent(language, createDemoCalendar(now));
  const tasksTitle = language === "de" ? "Deine Aufgaben" : "Your tasks";
  const mailRows = content.unassignedMails.map((mail) => mailRowOf(userId, mail));

  for (const { jobs: phaseJobs, ...phase } of content.phases) {
    const context = {
      userId,
      phaseId: randomUUID(),
      isArchived: phase.completedAt !== null,
      tasksTitle,
    };
    await tx.insert(phases).values({ ...phase, id: context.phaseId, userId });

    for (const job of phaseJobs) {
      const inserted = await insertJob(tx, job, context);
      if (!job.activities) continue;
      const mails = await insertApplication(tx, job, job.activities, { ...context, ...inserted });
      mailRows.push(...mails);
    }
  }

  await tx.insert(mailMessages).values(mailRows);
  // Without a next sync, nothing ever tries to connect to this made-up mailbox.
  await tx.insert(mailAccounts).values({
    userId,
    host: "imap.example.com",
    username: demoMailbox,
    encryptedPassword: "",
    nextSyncAt: null,
    lastSyncedAt: now,
  });
}
