import {
  phaseActivityListSchema,
  phaseFlowSchema,
  phaseListSchema,
  phaseSchema,
  type PhaseCreate,
  type PhaseInput,
} from "@appligator/shared";
import type { ApiClient } from "../api/apiClient.ts";

export function createPhasesApi(api: ApiClient) {
  return {
    list: () => api.request("/phases", phaseListSchema),
    flow: (id: string) => api.request(`/phases/${id}/flow`, phaseFlowSchema),
    activities: (id: string) => api.request(`/phases/${id}/activities`, phaseActivityListSchema),
    create: (input: PhaseCreate) =>
      api.request("/phases", phaseSchema, { method: "POST", body: input }),
    update: (id: string, input: PhaseInput) =>
      api.request(`/phases/${id}`, phaseSchema, { method: "PUT", body: input }),
    complete: (id: string) =>
      api.request(`/phases/${id}/completion`, phaseSchema, { method: "POST" }),
  };
}
