import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { usePhases } from "./phaseQueries.ts";

const storageKey = "selectedPhaseId";

interface PhaseSelection {
  selectedId: string | null;
  selectPhase: (id: string) => void;
}

const PhaseSelectionContext = createContext<PhaseSelection | null>(null);

// The selection only lasts for the browser tab, so a new one starts with the active phase.
export function PhaseSelectionProvider({ children }: { children: ReactNode }) {
  const [selectedId, setSelectedId] = useState(() => sessionStorage.getItem(storageKey));
  const selection = useMemo(
    () => ({
      selectedId,
      selectPhase: (id: string) => {
        sessionStorage.setItem(storageKey, id);
        setSelectedId(id);
      },
    }),
    [selectedId],
  );

  return <PhaseSelectionContext value={selection}>{children}</PhaseSelectionContext>;
}

function usePhaseSelection() {
  const selection = useContext(PhaseSelectionContext);
  if (!selection) throw new Error("The phase selection needs its provider");
  return selection;
}

export function useSelectPhase() {
  return usePhaseSelection().selectPhase;
}

export function useActivePhase() {
  return usePhases().data?.find(({ completedAt }) => completedAt === null);
}

export function useSelectedPhase() {
  const { selectedId } = usePhaseSelection();
  const { data: phases } = usePhases();
  const activePhase = useActivePhase();
  return phases?.find(({ id }) => id === selectedId) ?? activePhase ?? phases?.[0];
}

export function useIsPhaseCompleted(id: string | undefined) {
  const phase = usePhases().data?.find((other) => other.id === id);
  return phase !== undefined && phase.completedAt !== null;
}
