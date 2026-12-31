import type { Job, JobInput, JobStatus } from "@appligator/shared";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { useApiClient } from "../api/useApiClient.ts";
import { useMarkViewed } from "../collection/useMarkViewed.ts";
import { phasesKey } from "../phases/phaseKeys.ts";
import { createJobsApi } from "./jobsApi.ts";

const searchLimit = 20;

export const jobKeys = {
  list: (phaseId: string, status: JobStatus | null) => ["jobs", "list", phaseId, status] as const,
  search: (search: string) => ["jobs", "search", search] as const,
  statusCounts: (phaseId: string) => ["jobs", "status-counts", phaseId] as const,
  detail: (id: string) => ["jobs", "detail", id] as const,
};

export function invalidateJobCollections(queryClient: QueryClient) {
  return Promise.all(
    [["jobs", "list"], ["jobs", "search"], ["jobs", "status-counts"], phasesKey].map((queryKey) =>
      queryClient.invalidateQueries({ queryKey }),
    ),
  );
}

function useJobsApi() {
  return createJobsApi(useApiClient());
}

export function useJobs(phaseId: string, status: JobStatus | null = null) {
  const jobsApi = useJobsApi();
  return useInfiniteQuery({
    queryKey: jobKeys.list(phaseId, status),
    queryFn: ({ pageParam }) => jobsApi.list({ phaseId, cursor: pageParam, status }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    select: (data) => data.pages.flatMap((page) => page.items),
  });
}

export function useOpenJobSearch(search: string) {
  const jobsApi = useJobsApi();
  return useQuery({
    queryKey: jobKeys.search(search),
    queryFn: () => jobsApi.list({ status: "open", search, limit: searchLimit }),
    select: (page) => page.items,
    placeholderData: keepPreviousData,
  });
}

export function useJobStatusCounts(phaseId: string) {
  const jobsApi = useJobsApi();
  return useQuery({
    queryKey: jobKeys.statusCounts(phaseId),
    queryFn: () => jobsApi.statusCounts(phaseId),
  });
}

export function useJob(id: string) {
  const jobsApi = useJobsApi();
  return useQuery({ queryKey: jobKeys.detail(id), queryFn: () => jobsApi.get(id) });
}

export function useSaveJob(id?: string) {
  const jobsApi = useJobsApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: JobInput) => (id ? jobsApi.update(id, input) : jobsApi.create(input)),
    onSuccess: (job: Job) => {
      queryClient.setQueryData(jobKeys.detail(job.id), job);
      return invalidateJobCollections(queryClient);
    },
  });
}

export function useDeleteJob(id: string) {
  const jobsApi = useJobsApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => jobsApi.remove(id),
    onSuccess: () =>
      Promise.all([
        invalidateJobCollections(queryClient),
        queryClient.invalidateQueries({ queryKey: jobKeys.detail(id), refetchType: "none" }),
      ]),
  });
}

export function usePinJob(id: string) {
  const jobsApi = useJobsApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (pinned: boolean) => jobsApi.pin(id, pinned),
    onSuccess: (_, pinned) => {
      queryClient.setQueryData<Job>(jobKeys.detail(id), (job) => job && { ...job, pinned });
      return invalidateJobCollections(queryClient);
    },
  });
}

export function useMarkJobViewed(job: Job) {
  useMarkViewed("jobs", job, useJobsApi().markViewed);
}
