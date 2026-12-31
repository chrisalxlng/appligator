import {
  jobListPageSchema,
  jobSchema,
  jobStatusCountsSchema,
  type JobInput,
  type JobStatus,
} from "@appligator/shared";
import type { ApiClient } from "../api/apiClient.ts";
import { listPath } from "../api/listPath.ts";

interface JobListParams {
  phaseId?: string;
  cursor?: string | null;
  status?: JobStatus | null;
  search?: string;
  limit?: number;
}

export function createJobsApi(api: ApiClient) {
  return {
    list: (params: JobListParams) =>
      api.request(listPath("/jobs", { ...params }), jobListPageSchema),
    statusCounts: (phaseId: string) =>
      api.request(listPath("/jobs/status-counts", { phaseId }), jobStatusCountsSchema),
    get: (id: string) => api.request(`/jobs/${id}`, jobSchema),
    create: (input: JobInput) => api.request("/jobs", jobSchema, { method: "POST", body: input }),
    update: (id: string, input: JobInput) =>
      api.request(`/jobs/${id}`, jobSchema, { method: "PUT", body: input }),
    remove: (id: string) => api.requestWithoutContent(`/jobs/${id}`, { method: "DELETE" }),
    pin: (id: string, pinned: boolean) =>
      api.requestWithoutContent(`/jobs/${id}/pin`, { method: "PUT", body: { pinned } }),
    markViewed: (id: string) => api.requestWithoutContent(`/jobs/${id}/view`, { method: "POST" }),
  };
}
