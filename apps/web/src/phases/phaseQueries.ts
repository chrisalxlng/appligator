import type { PhaseCreate, PhaseInput } from "@appligator/shared";
import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { useApiClient } from "../api/useApiClient.ts";
import { createPhasesApi } from "./phasesApi.ts";
import { phasesKey } from "./phaseKeys.ts";

function usePhasesApi() {
  return createPhasesApi(useApiClient());
}

export function usePhases() {
  const phasesApi = usePhasesApi();
  return useQuery({ queryKey: phasesKey, queryFn: phasesApi.list });
}

export function usePhaseFlow(id: string) {
  const phasesApi = usePhasesApi();
  return useQuery({ queryKey: [...phasesKey, id, "flow"], queryFn: () => phasesApi.flow(id) });
}

export function usePhaseActivities(id: string) {
  const phasesApi = usePhasesApi();
  return useQuery({
    queryKey: [...phasesKey, id, "activities"],
    queryFn: () => phasesApi.activities(id),
  });
}

// Completing a phase changes its applications and discards suggestions for emails.
function invalidateContents(queryClient: QueryClient) {
  return Promise.all(
    [phasesKey, ["jobs"], ["applications"], ["mail", "messages"]].map((queryKey) =>
      queryClient.invalidateQueries({ queryKey }),
    ),
  );
}

export function useStartPhase() {
  const phasesApi = usePhasesApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PhaseCreate) => phasesApi.create(input),
    onSuccess: () => invalidateContents(queryClient),
  });
}

export function useSavePhase(id: string) {
  const phasesApi = usePhasesApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PhaseInput) => phasesApi.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: phasesKey }),
  });
}

export function useCompletePhase(id: string) {
  const phasesApi = usePhasesApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => phasesApi.complete(id),
    onSuccess: () => invalidateContents(queryClient),
  });
}
