import type { PhaseActivity } from "@appligator/shared";
import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { phasesKey } from "../phases/phaseKeys.ts";
import { usePhasesApi } from "../phases/phaseQueries.ts";

const previewCount = 5;

const activitiesKey = (phaseId: string) => [...phasesKey, phaseId, "activities"] as const;

export type ActivityKind = "upcoming" | "past";

export function usePhaseActivities(phaseId: string, kind: ActivityKind) {
  const phasesApi = usePhasesApi();
  const load = kind === "upcoming" ? phasesApi.upcomingActivities : phasesApi.activities;
  return useInfiniteQuery({
    queryKey: [...activitiesKey(phaseId), "list", kind],
    queryFn: ({ pageParam }) => load(phaseId, { cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    select: (data) => data.pages.flatMap((page) => page.items),
  });
}

export function usePhaseActivityCounts(phaseId: string) {
  const phasesApi = usePhasesApi();
  return useQuery({
    queryKey: [...activitiesKey(phaseId), "counts"],
    queryFn: () => phasesApi.activityCounts(phaseId),
  });
}

export function useRecentActivities(phaseId: string) {
  const phasesApi = usePhasesApi();
  return useQuery({
    queryKey: [...activitiesKey(phaseId), "recent"],
    queryFn: () => phasesApi.activities(phaseId, { limit: previewCount }),
    select: ({ items }): PhaseActivity[] => items,
  });
}

/** The next steps, or all steps of a day. */
export function useNextActivities(phaseId: string, date: string | null) {
  const phasesApi = usePhasesApi();
  return useQuery({
    queryKey: [...activitiesKey(phaseId), "next", date],
    queryFn: () => phasesApi.upcomingActivities(phaseId, date ? { date } : { limit: previewCount }),
    select: ({ items }): PhaseActivity[] => items,
    placeholderData: keepPreviousData,
  });
}

export function useUpcomingDays(phaseId: string) {
  const phasesApi = usePhasesApi();
  return useQuery({
    queryKey: [...activitiesKey(phaseId), "days"],
    queryFn: () => phasesApi.upcomingDays(phaseId),
  });
}
