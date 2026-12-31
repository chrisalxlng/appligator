import { jobLimits } from "@appligator/shared";
import { Field, TextInput } from "@appligator/ui";
import { useTranslation } from "react-i18next";
import { useDefaultPhaseName } from "./usePhaseName.ts";

interface PhaseNameFieldProps {
  startedAt: Date;
  name: string;
  onNameChange: (name: string) => void;
}

export function PhaseNameField({ startedAt, name, onNameChange }: PhaseNameFieldProps) {
  const { t } = useTranslation();

  return (
    <Field label={t("phases.name")}>
      <TextInput
        value={name}
        maxLength={jobLimits.textLength}
        placeholder={useDefaultPhaseName()(startedAt)}
        onChange={(event) => onNameChange(event.target.value)}
      />
    </Field>
  );
}

export function phaseNameOf(input: string) {
  return input.trim() || null;
}
