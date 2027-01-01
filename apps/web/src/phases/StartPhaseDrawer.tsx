import type { Phase } from "@appligator/shared";
import { ErrorMessage, useSuccessToast } from "@appligator/ui";
import { IconPlus } from "@tabler/icons-react";
import { useNavigate } from "@tanstack/react-router";
import { useRef, useState, type FormEvent, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { FormDrawer } from "../forms/FormDrawer.tsx";
import { useUnsavedChanges } from "../forms/useUnsavedChanges.ts";
import { useSaveErrorText } from "../demo/useSaveErrorText.ts";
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
  const nameRef = useRef<HTMLInputElement>(null);

  function handleStarted(phase: Phase) {
    onOpenChange(false);
    showSuccess(t("phases.toast.added"));
    // Leaves the details of an item first, because they would select their own phase again.
    void navigate({ to: "/app" }).then(() => {
      selectPhase(phase.id);
      onStarted?.();
    });
  }

  return (
    <FormDrawer
      title={t("phases.addTitle")}
      open={open}
      onOpenChange={onOpenChange}
      initialFocus={nameRef}
    >
      <StartPhaseForm nameRef={nameRef} onStarted={handleStarted} />
    </FormDrawer>
  );
}

interface StartPhaseFormProps {
  nameRef: RefObject<HTMLInputElement | null>;
  onStarted: (phase: Phase) => void;
}

function StartPhaseForm({ nameRef, onStarted }: StartPhaseFormProps) {
  const { t } = useTranslation();
  const activePhase = useActivePhase();
  const saveErrorText = useSaveErrorText();
  const startPhase = useStartPhase();
  const [name, setName] = useState("");
  useUnsavedChanges(name);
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
      <PhaseNameField startedAt={startedAt} name={name} onNameChange={setName} inputRef={nameRef} />
      {startPhase.isError && !isConfirming && (
        <ErrorMessage>{saveErrorText(startPhase.error, t("phases.saveError"))}</ErrorMessage>
      )}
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
