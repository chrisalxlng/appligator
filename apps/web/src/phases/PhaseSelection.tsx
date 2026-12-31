import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createSafeStorage } from "../storage/safeStorage.ts";
import { usePhases } from "./phaseQueries.ts";

const storage = createSafeStorage(() => sessionStorage);
const storageKey = "appligator.selectedPhaseId";

interface PhaseSelection {
  selectedId: string | null;
  selectPhase: (id: string) => void;
  isSwitchingRef: RefObject<boolean>;
}

const PhaseSelectionContext = createContext<PhaseSelection | null>(null);

// The selection only lasts for the browser tab, so a new one starts with the active phase.
export function PhaseSelectionProvider({ children }: { children: ReactNode }) {
  const [selectedId, setSelectedId] = useState(() => storage.read(storageKey));
  const isSwitchingRef = useRef(false);
  const selection = useMemo(
    () => ({
      selectedId,
      selectPhase: (id: string) => {
        storage.write(storageKey, id);
        setSelectedId(id);
      },
      isSwitchingRef,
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

/** Selects a phase and leaves the opened item, which must not select its own phase again meanwhile. */
export function useSwitchPhase() {
  const { selectPhase, isSwitchingRef } = usePhaseSelection();

  return async (id: string, leaveItem: () => Promise<void>) => {
    isSwitchingRef.current = true;
    selectPhase(id);
    try {
      await leaveItem();
    } finally {
      isSwitchingRef.current = false;
    }
  };
}

export function useIsSwitchingPhaseRef() {
  return usePhaseSelection().isSwitchingRef;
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
