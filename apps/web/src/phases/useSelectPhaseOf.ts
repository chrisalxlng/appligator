import { useEffect } from "react";
import { useSelectedPhase, useSelectPhase } from "./PhaseSelection.tsx";

// A link can lead to the content of another phase, which the lists around it must match.
export function useSelectPhaseOf({ phaseId }: { phaseId: string }) {
  const selectPhase = useSelectPhase();
  const selectedId = useSelectedPhase()?.id;

  useEffect(() => {
    if (selectedId && selectedId !== phaseId) selectPhase(phaseId);
  }, [phaseId, selectedId, selectPhase]);
}
