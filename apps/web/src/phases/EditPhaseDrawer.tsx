import type { Phase } from "@appligator/shared";
import { ErrorMessage, useSuccessToast } from "@appligator/ui";
import { IconPencil } from "@tabler/icons-react";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { FormDrawer } from "../forms/FormDrawer.tsx";
import { useUnsavedChanges } from "../forms/useUnsavedChanges.ts";
import styles from "../details/form.module.css";
import { SubmitButton } from "../shortcuts/SubmitButton.tsx";
import { PhaseNameField, phaseNameOf } from "./PhaseNameField.tsx";
import { useSavePhase } from "./phaseQueries.ts";

interface EditPhaseDrawerProps {
  phase: Phase;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditPhaseDrawer({ phase, open, onOpenChange }: EditPhaseDrawerProps) {
  const { t } = useTranslation();
  const showSuccess = useSuccessToast();

  function handleSaved() {
    onOpenChange(false);
    showSuccess(t("phases.toast.updated"));
  }

  return (
    <FormDrawer title={t("phases.editTitle")} open={open} onOpenChange={onOpenChange}>
      <EditPhaseForm phase={phase} onSaved={handleSaved} />
    </FormDrawer>
  );
}

function EditPhaseForm({ phase, onSaved }: { phase: Phase; onSaved: () => void }) {
  const { t } = useTranslation();
  const save = useSavePhase(phase.id);
  const [name, setName] = useState(phase.name ?? "");
  useUnsavedChanges(name);

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate({ name: phaseNameOf(name) }, { onSuccess: onSaved });
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <PhaseNameField startedAt={new Date(phase.startedAt)} name={name} onNameChange={setName} />
      {save.isError && <ErrorMessage>{t("phases.saveError")}</ErrorMessage>}
      <SubmitButton icon={IconPencil} pending={save.isPending}>
        {t("phases.editSubmit")}
      </SubmitButton>
    </form>
  );
}
