import { Navigate } from "@tanstack/react-router";
import { firstVisibleId, usePinnedCollapsed } from "../collection/usePinnedCollapsed.ts";
import { useIsWide } from "../shell/useMediaQuery.ts";
import { useJobs } from "./jobQueries.ts";
import { useSelectedPhase } from "../phases/PhaseSelection.tsx";

export function JobsIndex() {
  const isWide = useIsWide();
  const [pinnedCollapsed] = usePinnedCollapsed("jobs");
  const firstJobId = firstVisibleId(useJobs(useSelectedPhase()!.id).data ?? [], pinnedCollapsed);

  if (!isWide || !firstJobId) return null;
  return <Navigate to="/app/jobs/$jobId" params={{ jobId: firstJobId }} replace />;
}
