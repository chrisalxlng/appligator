import { useEffect } from "react";
import { useIsSwitchingPhaseRef, useSelectedPhase, useSelectPhase } from "./PhaseSelection.tsx";

// A link can lead to the content of another phase, which the lists around it must match.
export function useSelectPhaseOf({ phaseId }: { phaseId: string | undefined }) {
  const selectPhase = useSelectPhase();
  const isSwitchingRef = useIsSwitchingPhaseRef();
  const selectedId = useSelectedPhase()?.id;

  useEffect(() => {
    if (isSwitchingRef.current) return;
    if (phaseId && selectedId && selectedId !== phaseId) selectPhase(phaseId);
  }, [phaseId, selectedId, selectPhase, isSwitchingRef]);
}
