import { Navigate } from "@tanstack/react-router";
import { firstVisibleId, usePinnedCollapsed } from "../collection/usePinnedCollapsed.ts";
import { useIsWide } from "../shell/useMediaQuery.ts";
import { useApplications } from "./applicationQueries.ts";
import { useSelectedPhase } from "../phases/PhaseSelection.tsx";

export function ApplicationsIndex() {
  const isWide = useIsWide();
  const [pinnedCollapsed] = usePinnedCollapsed("applications");
  const firstApplicationId = firstVisibleId(
    useApplications(useSelectedPhase()!.id).data ?? [],
    pinnedCollapsed,
  );

  if (!isWide || !firstApplicationId) return null;
  return (
    <Navigate
      to="/app/applications/$applicationId"
      params={{ applicationId: firstApplicationId }}
      replace
    />
  );
}
