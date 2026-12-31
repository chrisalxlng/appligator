import {
  applicationListPageSchema,
  applicationSchema,
  applicationStatusCountsSchema,
  type ApplicationCreate,
  type ApplicationInput,
  type ApplicationStatus,
} from "@appligator/shared";
import type { ApiClient } from "../api/apiClient.ts";
import { listPath } from "../api/listPath.ts";

export function createApplicationsApi(api: ApiClient) {
  return {
    list: (phaseId: string, cursor: string | null, status: ApplicationStatus | null) =>
      api.request(
        listPath("/applications", { phaseId, cursor, status }),
        applicationListPageSchema,
      ),
    search: (search: string, limit: number) =>
      api.request(listPath("/applications", { search, limit }), applicationListPageSchema),
    statusCounts: (phaseId: string) =>
      api.request(
        listPath("/applications/status-counts", { phaseId }),
        applicationStatusCountsSchema,
      ),
    get: (id: string) => api.request(`/applications/${id}`, applicationSchema),
    create: (input: ApplicationCreate) =>
      api.request("/applications", applicationSchema, { method: "POST", body: input }),
    update: (id: string, input: ApplicationInput) =>
      api.request(`/applications/${id}`, applicationSchema, { method: "PUT", body: input }),
    pin: (id: string, pinned: boolean) =>
      api.requestWithoutContent(`/applications/${id}/pin`, { method: "PUT", body: { pinned } }),
    markViewed: (id: string) =>
      api.requestWithoutContent(`/applications/${id}/view`, { method: "POST" }),
    remove: (id: string) => api.requestWithoutContent(`/applications/${id}`, { method: "DELETE" }),
  };
}
