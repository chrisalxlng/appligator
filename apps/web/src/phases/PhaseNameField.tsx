import { jobLimits } from "@appligator/shared";
import { Field, TextInput } from "@appligator/ui";
import type { RefObject } from "react";
import { useTranslation } from "react-i18next";
import { useDefaultPhaseName } from "./usePhaseName.ts";

interface PhaseNameFieldProps {
  startedAt: Date;
  name: string;
  onNameChange: (name: string) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
}

export function PhaseNameField({ startedAt, name, onNameChange, inputRef }: PhaseNameFieldProps) {
  const { t } = useTranslation();

  return (
    <Field label={t("phases.name")}>
      <TextInput
        ref={inputRef}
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
