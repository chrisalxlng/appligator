import {
  activityTypes,
  aiLanguages,
  aiProviders,
  applicationStatuses,
  companyTypes,
  currencies,
  employmentTypes,
  mailErrorCodes,
  mailFolders,
  mailMessageStatuses,
  salaryPeriods,
  workModels,
  type ActivityTerms,
  type ActivityType,
  type Attachment,
  type ContractTerm,
  type MailFolder,
  type NoticePeriod,
  type WorkingHours,
} from "@appligator/shared";
import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const companyTypeEnum = pgEnum("company_type", companyTypes);
export const currencyEnum = pgEnum("currency", currencies);
export const salaryPeriodEnum = pgEnum("salary_period", salaryPeriods);
export const workModelEnum = pgEnum("work_model", workModels);
export const employmentTypeEnum = pgEnum("employment_type", employmentTypes);
export const applicationStatusEnum = pgEnum("application_status", applicationStatuses);
export const activityTypeEnum = pgEnum("activity_type", activityTypes);
export const aiProviderEnum = pgEnum("ai_provider", aiProviders);
export const aiLanguageEnum = pgEnum("ai_language", aiLanguages);
export const mailErrorEnum = pgEnum("mail_error", mailErrorCodes);
export const mailFolderEnum = pgEnum("mail_folder", mailFolders);
export const mailMessageStatusEnum = pgEnum("mail_message_status", mailMessageStatuses);

function jobDetailColumns() {
  return {
    companyType: companyTypeEnum(),
    employeeCount: integer(),
    salaryCurrency: currencyEnum(),
    salaryPeriod: salaryPeriodEnum(),
    salaryMin: integer(),
    salaryMax: integer(),
    bonuses: text()
      .array()
      .notNull()
      .default(sql`'{}'`),
    benefits: text()
      .array()
      .notNull()
      .default(sql`'{}'`),
    employmentType: employmentTypeEnum(),
    workModel: workModelEnum(),
    homeOfficePercentage: integer(),
    workingHours: jsonb().$type<WorkingHours>(),
    locations: text()
      .array()
      .notNull()
      .default(sql`'{}'`),
    commuteDistance: integer(),
    commuteDuration: integer(),
    vacationDays: numeric({ precision: 4, scale: 1, mode: "number" }),
    startDate: date(),
    contractTerm: jsonb().$type<ContractTerm>(),
    probationMonths: integer(),
    noticePeriod: jsonb().$type<NoticePeriod>(),
    notes: text().notNull().default(""),
  };
}

export const phases = pgTable(
  "phases",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: text().notNull(),
    name: text(),
    startedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp({ withTimezone: true }),
  },
  (table) => [
    index().on(table.userId, table.startedAt.desc()),
    uniqueIndex("phases_one_active_per_user")
      .on(table.userId)
      .where(sql`${table.completedAt} is null`),
  ],
);

export const jobs = pgTable(
  "jobs",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: text().notNull(),
    phaseId: uuid()
      .notNull()
      .references(() => phases.id, { onDelete: "restrict" }),
    link: text(),
    description: text().notNull(),
    summary: text().notNull(),
    company: text().notNull(),
    position: text().notNull(),
    ...jobDetailColumns(),
    applicationDeadline: date(),
    viewedAt: timestamp({ withTimezone: true }),
    pinned: boolean().notNull().default(false),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index().on(table.phaseId, table.pinned.desc(), table.createdAt.desc(), table.id.desc()),
  ],
);

export const applications = pgTable(
  "applications",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: text().notNull(),
    jobId: uuid()
      .notNull()
      .unique()
      .references(() => jobs.id, { onDelete: "restrict" }),
    status: applicationStatusEnum().notNull(),
    pinned: boolean().notNull().default(false),
    company: text().notNull(),
    position: text().notNull(),
    ...jobDetailColumns(),
    viewedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index().on(table.userId, table.pinned.desc(), table.createdAt.desc(), table.id.desc()),
  ],
);

export const activities = pgTable(
  "activities",
  {
    id: uuid().primaryKey().defaultRandom(),
    applicationId: uuid()
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    type: activityTypeEnum().notNull(),
    occurredAt: timestamp({ withTimezone: true }).notNull(),
    terms: jsonb().$type<ActivityTerms>(),
    detailsReviewed: boolean().notNull().default(false),
    automatic: boolean().notNull().default(false),
    appointmentAt: timestamp({ withTimezone: true }),
    dueDate: date(),
    responseDeadline: date(),
    notes: text().notNull().default(""),
    attachments: jsonb()
      .$type<Attachment[]>()
      .notNull()
      .default(sql`'[]'`),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index().on(table.applicationId, table.occurredAt)],
);

export const aiSettings = pgTable("ai_settings", {
  userId: text().primaryKey(),
  provider: aiProviderEnum().notNull(),
  model: text().notNull(),
  encryptedApiKey: text().notNull(),
  language: aiLanguageEnum().notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  accessUpdatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export interface MailFolderCursor {
  uidValidity: string;
  lastUid: number;
}

export type MailCursors = Partial<Record<MailFolder, MailFolderCursor>>;

export const mailAccounts = pgTable(
  "mail_accounts",
  {
    userId: text().primaryKey(),
    host: text().notNull(),
    username: text().notNull(),
    encryptedPassword: text().notNull(),
    cursors: jsonb().$type<MailCursors>().notNull().default({}),
    nextSyncAt: timestamp({ withTimezone: true }).defaultNow(),
    lastSyncedAt: timestamp({ withTimezone: true }),
    syncError: mailErrorEnum(),
    syncFailures: integer().notNull().default(0),
    aiAssignment: boolean().notNull().default(false),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    accessUpdatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index().on(table.nextSyncAt)],
);

export interface MailContent {
  subject: string;
  from: string;
  to: string;
  sentAt: string | null;
  body: string;
  attachmentCount: number;
}

export interface MailActivityDates {
  appointmentAt: string | null;
  dueDate: string | null;
  responseDeadline: string | null;
}

export interface MailSuggestion extends MailActivityDates {
  applicationId: string;
  activityType: ActivityType;
}

export const mailMessages = pgTable(
  "mail_messages",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: text().notNull(),
    messageIdHash: text().notNull(),
    folder: mailFolderEnum().notNull(),
    status: mailMessageStatusEnum().notNull().default("pending"),
    content: jsonb().$type<MailContent>().notNull(),
    applicationId: uuid().references(() => applications.id, { onDelete: "set null" }),
    activityId: uuid().references(() => activities.id, { onDelete: "set null" }),
    referencedHashes: text()
      .array()
      .notNull()
      .default(sql`'{}'`),
    suggestion: jsonb().$type<MailSuggestion>(),
    classifiedAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique().on(table.userId, table.messageIdHash),
    index().on(table.userId, table.status, table.createdAt.desc()),
  ],
);

export const mailAssignments = pgTable(
  "mail_assignments",
  {
    userId: text().notNull(),
    messageIdHash: text().notNull(),
    sender: text().notNull(),
    applicationId: uuid()
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.messageIdHash] }),
    index().on(table.userId, table.sender),
  ],
);

export const demoSessions = pgTable("demo_sessions", {
  userId: text().primaryKey(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
