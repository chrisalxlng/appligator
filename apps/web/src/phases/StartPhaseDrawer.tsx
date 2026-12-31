import type { Phase } from "@appligator/shared";
import { Drawer, ErrorMessage, useSuccessToast } from "@appligator/ui";
import { IconPlus } from "@tabler/icons-react";
import { useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import styles from "../details/form.module.css";
import { SubmitButton } from "../shortcuts/SubmitButton.tsx";
import { CompletePhaseDialog } from "./CompletePhaseDialog.tsx";
import { PhaseNameField, phaseNameOf } from "./PhaseNameField.tsx";
import { useStartPhase } from "./phaseQueries.ts";
import { useActivePhase, useSelectPhase } from "./PhaseSelection.tsx";

interface StartPhaseDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStarted?: () => void;
}

export function StartPhaseDrawer({ open, onOpenChange, onStarted }: StartPhaseDrawerProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const selectPhase = useSelectPhase();
  const showSuccess = useSuccessToast();

  function handleStarted(phase: Phase) {
    onOpenChange(false);
    showSuccess(t("phases.toast.added"));
    // Leaves the details of an item first, because they would select their own phase again.
    void navigate({ to: "/" }).then(() => {
      selectPhase(phase.id);
      onStarted?.();
    });
  }

  return (
    <Drawer
      title={t("phases.addTitle")}
      closeLabel={t("common.close")}
      open={open}
      onOpenChange={onOpenChange}
    >
      <StartPhaseForm onStarted={handleStarted} />
    </Drawer>
  );
}

function StartPhaseForm({ onStarted }: { onStarted: (phase: Phase) => void }) {
  const { t } = useTranslation();
  const activePhase = useActivePhase();
  const startPhase = useStartPhase();
  const [name, setName] = useState("");
  const [startedAt] = useState(() => new Date());
  const [isConfirming, setIsConfirming] = useState(false);

  function start(completeActive: boolean) {
    // The refetched phases may replace this form, which would drop the callbacks of mutate.
    void startPhase.mutateAsync({ name: phaseNameOf(name), completeActive }).then(
      (phase) => {
        setIsConfirming(false);
        onStarted(phase);
      },
      () => {},
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!activePhase) return start(false);

    startPhase.reset();
    setIsConfirming(true);
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <PhaseNameField startedAt={startedAt} name={name} onNameChange={setName} />
      {startPhase.isError && !isConfirming && <ErrorMessage>{t("phases.saveError")}</ErrorMessage>}
      <SubmitButton icon={IconPlus} pending={startPhase.isPending}>
        {t("phases.addSubmit")}
      </SubmitButton>
      {activePhase && (
        <CompletePhaseDialog
          phase={activePhase}
          startsNext
          open={isConfirming}
          onOpenChange={setIsConfirming}
          onConfirm={() => start(true)}
          mutation={startPhase}
        />
      )}
    </form>
  );
}
