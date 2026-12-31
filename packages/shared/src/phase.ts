import { z } from "zod";
import { requiredText } from "./job.ts";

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

export const noActivePhaseSchema = z.object({ error: z.literal("noActivePhase") });
export const activePhaseExistsSchema = z.object({ error: z.literal("activePhaseExists") });
export const phaseCompletedSchema = z.object({ error: z.literal("phaseCompleted") });

export type PhaseInput = z.infer<typeof phaseInputSchema>;
export type PhaseCreate = z.infer<typeof phaseCreateSchema>;
export type Phase = z.infer<typeof phaseSchema>;
