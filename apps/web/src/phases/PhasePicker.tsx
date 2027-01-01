import type { Phase } from "@appligator/shared";
import { Badge, SearchList } from "@appligator/ui";
import { IconCheck, IconChevronDown } from "@tabler/icons-react";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useRef, useState, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import pickerStyles from "../picker/picker.module.css";
import { PickerPopup } from "../picker/PickerPopup.tsx";
import { SidebarButton } from "../shell/SidebarButton.tsx";
import a11y from "../styles/visuallyHidden.module.css";
import { usePhases } from "./phaseQueries.ts";
import styles from "./PhasePicker.module.css";
import { useSelectedPhase, useSwitchPhase } from "./PhaseSelection.tsx";
import { StartPhaseDrawer } from "./StartPhaseDrawer.tsx";
import { usePhaseName } from "./usePhaseName.ts";

export function PhasePicker({ onSelected }: { onSelected?: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { jobId, applicationId, messageId } = useParams({ strict: false });
  const switchPhase = useSwitchPhase();
  const selectedPhase = useSelectedPhase();
  const phaseName = usePhaseName();
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  if (!selectedPhase) return null;

  async function select(phase: Phase) {
    setOpen(false);
    await switchPhase(phase.id, async () => {
      if (jobId) await navigate({ to: "/app/jobs" });
      if (applicationId) await navigate({ to: "/app/applications" });
      if (messageId) await navigate({ to: "/app/emails" });
    });
    onSelected?.();
  }

  function add() {
    setOpen(false);
    setIsAdding(true);
  }

  return (
    <>
      <SidebarButton
        ref={buttonRef}
        icon={IconChevronDown}
        label={t("phases.picker.open", { name: phaseName(selectedPhase) })}
        title={phaseName(selectedPhase)}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      />
      <PickerPopup
        title={t("phases.picker.title")}
        open={open}
        onOpenChange={setOpen}
        inputRef={inputRef}
        buttonRef={buttonRef}
        nextDrawerOpen={isAdding}
      >
        <PhaseSearch
          inputRef={inputRef}
          selectedId={selectedPhase.id}
          onSelect={(phase) => void select(phase)}
          onAdd={add}
        />
      </PickerPopup>
      <StartPhaseDrawer open={isAdding} onOpenChange={setIsAdding} onStarted={onSelected} />
    </>
  );
}

const addOption = "add";

interface PhaseSearchProps {
  inputRef: RefObject<HTMLInputElement | null>;
  selectedId: string;
  onSelect: (phase: Phase) => void;
  onAdd: () => void;
}

function PhaseSearch({ inputRef, selectedId, onSelect, onAdd }: PhaseSearchProps) {
  const { t } = useTranslation();
  const { data: phases = [] } = usePhases();
  const phaseName = usePhaseName();
  const [search, setSearch] = useState("");
  const term = search.trim().toLowerCase();
  const matches = phases.filter((phase) => phaseName(phase).toLowerCase().includes(term));

  return (
    <SearchList<Phase | typeof addOption>
      items={term ? matches : [addOption, ...matches]}
      search={search}
      onSearchChange={setSearch}
      onSelect={(option) => (option === addOption ? onAdd() : onSelect(option))}
      itemKey={(option) => (option === addOption ? option : option.id)}
      renderItem={(option) =>
        option === addOption ? (
          <span className={pickerStyles.action}>{t("phases.addTitle")}</span>
        ) : (
          <PhaseOption phase={option} isSelected={option.id === selectedId} />
        )
      }
      inputLabel={t("phases.picker.search")}
      placeholder={t("phases.picker.searchPlaceholder")}
      listLabel={t("phases.picker.title")}
      inputRef={inputRef}
      status={
        matches.length === 0 && <p>{t("phases.picker.noMatches", { search: search.trim() })}</p>
      }
    />
  );
}

function PhaseOption({ phase, isSelected }: { phase: Phase; isSelected: boolean }) {
  const { t } = useTranslation();
  const jobs = t("phases.jobCount", { count: phase.jobCount });
  const applications = t("phases.applicationCount", { count: phase.applicationCount });

  return (
    <span className={styles.option}>
      <span className={styles.text}>
        <span className={styles.heading}>
          <span className={styles.name}>{usePhaseName()(phase)}</span>
          {!phase.completedAt && <Badge tone="success">{t("phases.active")}</Badge>}
        </span>
        <span className={styles.meta}>
          {jobs} • {applications}
        </span>
      </span>
      {isSelected && (
        <>
          <IconCheck size={20} stroke={2.4} className={styles.check} aria-hidden />
          <span className={a11y.visuallyHidden}>{t("phases.picker.selected")}</span>
        </>
      )}
    </span>
  );
}
