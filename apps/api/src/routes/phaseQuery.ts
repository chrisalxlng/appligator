import { z } from "zod";

export const phaseQuerySchema = z.object({ phaseId: z.uuid().optional() });
