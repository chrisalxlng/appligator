import { z } from "zod";
import { activityStatusOf, type ActivityType } from "./activity.ts";
import { requiredText } from "./job.ts";
import type { ApplicationStatus } from "./status.ts";

export const phaseInputSchema = z.object({ name: requiredText.nullable() });

export const phaseCreateSchema = phaseInputSchema.extend({ completeActive: z.boolean() });

export const phaseSchema = phaseInputSchema.extend({
  id: z.uuid(),
  startedAt: z.iso.datetime(),
  completedAt: z.iso.datetime().nullable(),
  jobCount: z.int().min(0),
  applicationCount: z.int().min(0),
  pendingApplicationCount: z.int().min(0),
});

export const phaseListSchema = z.array(phaseSchema);

export const applicationOutcomes = [
  "accepted",
  "declined",
  "rejected",
  "withdrawn",
  "noResponse",
  "pending",
] as const;

const applicationPathSchema = z.object({
  interviewed: z.boolean(),
  offered: z.boolean(),
  outcome: z.enum(applicationOutcomes),
});

export const phaseFlowSchema = z.array(applicationPathSchema.extend({ count: z.int().min(1) }));

export type ApplicationOutcome = (typeof applicationOutcomes)[number];
type ApplicationPath = z.infer<typeof applicationPathSchema>;
export type PhaseFlow = z.infer<typeof phaseFlowSchema>;

function outcomeOf(status: ApplicationStatus): ApplicationOutcome {
  return applicationOutcomes.find((outcome) => outcome === status) ?? "pending";
}

export function applicationPathOf(
  status: ApplicationStatus,
  types: ActivityType[],
): ApplicationPath {
  const reached = new Set(types.map(activityStatusOf));
  const outcome = outcomeOf(status);
  return {
    interviewed: reached.has("interviewing"),
    // Only an offer can be accepted or declined, even if nobody recorded receiving it.
    offered: reached.has("offer") || outcome === "accepted" || outcome === "declined",
    outcome,
  };
}

export const noActivePhaseSchema = z.object({ error: z.literal("noActivePhase") });
export const activePhaseExistsSchema = z.object({ error: z.literal("activePhaseExists") });
export const phaseCompletedSchema = z.object({ error: z.literal("phaseCompleted") });

export type PhaseInput = z.infer<typeof phaseInputSchema>;
export type PhaseCreate = z.infer<typeof phaseCreateSchema>;
export type Phase = z.infer<typeof phaseSchema>;
