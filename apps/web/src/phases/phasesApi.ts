import {
  phaseActivityCountsSchema,
  phaseActivityPageSchema,
  phaseFlowSchema,
  phaseListSchema,
  phaseSchema,
  upcomingDaysSchema,
  type PhaseCreate,
  type PhaseInput,
} from "@appligator/shared";
import type { ApiClient } from "../api/apiClient.ts";
import { listPath } from "../api/listPath.ts";

function timeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function createPhasesApi(api: ApiClient) {
  return {
    list: () => api.request("/phases", phaseListSchema),
    flow: (id: string) => api.request(`/phases/${id}/flow`, phaseFlowSchema),
    activities: (id: string, params: { cursor?: string | null; limit?: number }) =>
      api.request(listPath(`/phases/${id}/activities`, params), phaseActivityPageSchema),
    activityCounts: (id: string) =>
      api.request(`/phases/${id}/activity-counts`, phaseActivityCountsSchema),
    upcomingActivities: (
      id: string,
      params: { cursor?: string | null; limit?: number; date?: string | null },
    ) =>
      api.request(
        listPath(`/phases/${id}/upcoming-activities`, { ...params, timeZone: timeZone() }),
        phaseActivityPageSchema,
      ),
    upcomingDays: (id: string) =>
      api.request(
        listPath(`/phases/${id}/upcoming-days`, { timeZone: timeZone() }),
        upcomingDaysSchema,
      ),
    create: (input: PhaseCreate) =>
      api.request("/phases", phaseSchema, { method: "POST", body: input }),
    update: (id: string, input: PhaseInput) =>
      api.request(`/phases/${id}`, phaseSchema, { method: "PUT", body: input }),
    complete: (id: string) =>
      api.request(`/phases/${id}/completion`, phaseSchema, { method: "POST" }),
  };
}
