import {
  activityInputFromMail,
  type ActivityType,
  type MailAutoAssignmentOutcome,
} from "@appligator/shared";
import { and, asc, desc, eq, inArray, isNull } from "drizzle-orm";
import type { FastifyBaseLogger } from "fastify";
import type { LoadLanguageModel } from "../ai/storedLanguageModel.ts";
import type { Database } from "../db/database.ts";
import {
  applications,
  jobs,
  mailAssignments,
  mailMessages,
  type MailActivityDates,
} from "../db/schema.ts";
import { inActivePhase } from "../routes/phaseAccess.ts";
import { assignMessage, counterpartOf } from "./assignMessage.ts";
import { classifyMail } from "./classifyMail.ts";
import { SHARED_SENDER_DOMAINS } from "./sharedSenderDomains.ts";

const maxMailsPerRun = 10;
const maxCandidates = 50;

function hasSharedSender(sender: string) {
  const domain = sender.split("@")[1] ?? "";
  return SHARED_SENDER_DOMAINS.some((shared) => domain === shared || domain.endsWith(`.${shared}`));
}

type MailMessageRow = typeof mailMessages.$inferSelect;

interface AutoAssignerOptions {
  db: Database;
  loadLanguageModel: LoadLanguageModel;
  log: FastifyBaseLogger;
}

export function createMailAutoAssigner({ db, loadLanguageModel, log }: AutoAssignerOptions) {
  async function applicationOfThread({ userId, referencedHashes }: MailMessageRow) {
    if (referencedHashes.length === 0) return undefined;

    const [link] = await db
      .select({ applicationId: mailAssignments.applicationId })
      .from(mailAssignments)
      .innerJoin(applications, eq(applications.id, mailAssignments.applicationId))
      .innerJoin(jobs, eq(jobs.id, applications.jobId))
      .where(
        and(
          eq(mailAssignments.userId, userId),
          inActivePhase(db, userId),
          inArray(mailAssignments.messageIdHash, referencedHashes),
        ),
      )
      .orderBy(desc(mailAssignments.createdAt))
      .limit(1);
    return link?.applicationId;
  }

  // A sender who wrote about several applications doesn't tell which one this email is about.
  async function applicationOfSender(message: MailMessageRow) {
    const sender = counterpartOf(message);
    if (!sender || hasSharedSender(sender)) return undefined;

    const links = await db
      .selectDistinct({ applicationId: mailAssignments.applicationId })
      .from(mailAssignments)
      .innerJoin(applications, eq(applications.id, mailAssignments.applicationId))
      .innerJoin(jobs, eq(jobs.id, applications.jobId))
      .where(
        and(
          eq(mailAssignments.userId, message.userId),
          eq(mailAssignments.sender, sender),
          inActivePhase(db, message.userId),
        ),
      );
    return links.length === 1 ? links[0]!.applicationId : undefined;
  }

  function loadCandidates(userId: string, knownApplicationId: string | undefined) {
    return db
      .select({
        id: applications.id,
        company: applications.company,
        position: applications.position,
        status: applications.status,
      })
      .from(applications)
      .innerJoin(jobs, eq(jobs.id, applications.jobId))
      .where(
        and(
          eq(applications.userId, userId),
          inActivePhase(db, userId),
          knownApplicationId ? eq(applications.id, knownApplicationId) : undefined,
        ),
      )
      .orderBy(desc(applications.pinned), desc(applications.createdAt))
      .limit(maxCandidates);
  }

  function markClassified(message: MailMessageRow, changes: Partial<MailMessageRow> = {}) {
    return db
      .update(mailMessages)
      .set({ ...changes, classifiedAt: new Date() })
      .where(and(eq(mailMessages.id, message.id), eq(mailMessages.status, "pending")));
  }

  function assignAutomatically(
    message: MailMessageRow,
    applicationId: string,
    type: ActivityType,
    dates?: MailActivityDates,
  ) {
    return db.transaction(async (tx) => {
      await assignMessage(tx, {
        messageWhere: and(eq(mailMessages.id, message.id), eq(mailMessages.status, "pending")),
        applicationId,
        activity: activityInputFromMail(
          type,
          message.content,
          message.createdAt.toISOString(),
          dates,
        ),
        automatic: true,
      });
      await tx
        .update(mailMessages)
        .set({ classifiedAt: new Date() })
        .where(eq(mailMessages.id, message.id));
    });
  }

  async function processMessage(
    message: MailMessageRow,
    languageModel: Awaited<ReturnType<LoadLanguageModel>>,
  ): Promise<MailAutoAssignmentOutcome> {
    const knownApplicationId =
      (await applicationOfThread(message)) ?? (await applicationOfSender(message));

    if (!languageModel) {
      if (!knownApplicationId) {
        await markClassified(message);
        return "unassigned";
      }
      await assignAutomatically(message, knownApplicationId, "other");
      return "assigned";
    }

    const classification = await classifyMail({
      model: languageModel.model,
      content: message.content,
      isSent: message.folder === "sent",
      candidates: await loadCandidates(message.userId, knownApplicationId),
      receivedAt: message.createdAt,
    }).catch((error: unknown) => {
      // Without the model, the known application is still sure, just not what the email means.
      if (knownApplicationId) return { category: "unclear" as const };
      throw error;
    });

    if (knownApplicationId) {
      if (classification.category === "application" && classification.confident) {
        const { type, dates } = classification;
        await assignAutomatically(message, knownApplicationId, type, dates);
      } else {
        await assignAutomatically(message, knownApplicationId, "other");
      }
      return "assigned";
    }
    if (classification.category === "application" && classification.confident) {
      const { application, type, dates } = classification;
      await assignAutomatically(message, application.id, type, dates);
      return "assigned";
    }
    if (classification.category === "application") {
      await markClassified(message, {
        suggestion: {
          applicationId: classification.application.id,
          activityType: classification.type,
          ...classification.dates,
        },
      });
      return "suggested";
    }
    if (classification.category === "irrelevant" && classification.confident) {
      await markClassified(message, { status: "dismissed" });
      return "dismissed";
    }
    await markClassified(message);
    return "unassigned";
  }

  function loadModelIfAllowed(userId: string, aiAssignment: boolean) {
    return aiAssignment ? loadLanguageModel(userId, log) : undefined;
  }

  async function assignNewMails({
    userId,
    aiAssignment,
  }: {
    userId: string;
    aiAssignment: boolean;
  }) {
    const messages = await db
      .select()
      .from(mailMessages)
      .where(
        and(
          eq(mailMessages.userId, userId),
          eq(mailMessages.status, "pending"),
          isNull(mailMessages.classifiedAt),
        ),
      )
      .orderBy(asc(mailMessages.createdAt))
      .limit(maxMailsPerRun + 1);
    const languageModel = await loadModelIfAllowed(userId, aiAssignment);

    for (const message of messages.slice(0, maxMailsPerRun)) {
      try {
        await processMessage(message, languageModel);
      } catch (error) {
        // The email stays unclassified, so the next sync tries again once the provider recovered.
        log.warn({ err: error }, "Assigning an email automatically failed");
        return false;
      }
    }
    return messages.length > maxMailsPerRun;
  }

  // A message the user asks about is looked at again, even if it was dismissed before.
  async function assignMessageAgain(message: MailMessageRow, aiAssignment: boolean) {
    const [reset] = await db
      .update(mailMessages)
      .set({ status: "pending", suggestion: null, classifiedAt: null })
      .where(
        and(
          eq(mailMessages.id, message.id),
          inArray(mailMessages.status, ["pending", "dismissed"]),
        ),
      )
      .returning();
    if (!reset) return undefined;

    return processMessage(reset, await loadModelIfAllowed(reset.userId, aiAssignment));
  }

  return { assignNewMails, assignMessageAgain };
}
