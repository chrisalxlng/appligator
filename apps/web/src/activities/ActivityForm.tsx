import {
  activityLimits,
  activityTypeFields,
  type Attachment,
  type Activity,
  type ActivityInput,
  type ActivityType,
} from "@appligator/shared";
import { DateInput, ErrorMessage, Field, useFocusFirstError } from "@appligator/ui";
import type { Icon } from "@tabler/icons-react";
import type { UseMutationResult } from "@tanstack/react-query";
import { useState, type FormEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useUnsavedChanges } from "../forms/useUnsavedChanges.ts";
import { useSaveErrorText } from "../demo/useSaveErrorText.ts";
import { NotesField } from "../details/NotesField.tsx";
import formStyles from "../details/form.module.css";
import { SubmitButton } from "../shortcuts/SubmitButton.tsx";
import {
  toActivityFormValues,
  validateActivityForm,
  type ActivityFormErrors,
  type ActivityPrefill,
  type ActivityFormValues,
} from "./activityFormValues.ts";
import { AttachmentList } from "../attachments/AttachmentList.tsx";
import { DropZone } from "../attachments/DropZone.tsx";
import { useAddFiles } from "../attachments/useAddFiles.ts";
import { useFileCleanup } from "../attachments/useFileCleanup.ts";
import { TermsField } from "./TermsField.tsx";

interface ActivityFormProps<Result> {
  type: ActivityType;
  activity?: Activity;
  prefill?: ActivityPrefill;
  save: UseMutationResult<Result, Error, ActivityInput>;
  onSaved: (result: Result) => void;
  submit: { label: string; icon: Icon };
  header?: ReactNode;
  secondaryAction?: ReactNode;
}

export function ActivityForm<Result>({
  type,
  activity,
  prefill,
  save,
  onSaved,
  submit: { label: submitLabel, icon: SubmitIcon },
  header,
  secondaryAction,
}: ActivityFormProps<Result>) {
  const { t } = useTranslation();
  const saveErrorText = useSaveErrorText();
  const [values, setValues] = useState(() => toActivityFormValues(activity, prefill));
  const [errors, setErrors] = useState<ActivityFormErrors>({});
  const formRef = useFocusFirstError(errors);
  const files = useFileCleanup(values.attachments);
  const addedFiles = useAddFiles(
    activityLimits.attachments - values.attachments.length,
    (attachments) => updateAttachments((current) => [...current, ...attachments]),
  );
  const isUploading = addedFiles.uploads.length > 0;
  useUnsavedChanges([values, isUploading]);
  const fields = activityTypeFields[type];
  const clearLabel = t("fields.clear");

  function setValue<Key extends keyof ActivityFormValues>(key: Key) {
    return (value: ActivityFormValues[Key]) =>
      setValues((current) => ({ ...current, [key]: value }));
  }

  function updateAttachments(update: (attachments: Attachment[]) => Attachment[]) {
    setValues((current) => ({
      ...current,
      attachments: update(current.attachments).slice(0, activityLimits.attachments),
    }));
  }

  function errorFor(field: keyof ActivityFormErrors) {
    const error = errors[field];
    return error && t(`fields.errors.${error}`);
  }

  function submitForm(event: FormEvent) {
    event.preventDefault();
    if (isUploading) return;
    const result = validateActivityForm(type, values);
    setErrors(result.errors ?? {});
    if (!result.input) return;
    // Unlike the callbacks of mutate, the promise also settles when saving unmounts the form,
    // e.g. when applying turns the actions of the job into a link to the application.
    files.save(result.input.attachments, save.mutateAsync(result.input)).then(onSaved, () => {});
  }

  const submitButton = (
    <SubmitButton icon={SubmitIcon} pending={save.isPending || isUploading}>
      {submitLabel}
    </SubmitButton>
  );

  return (
    <DropZone label={t("attachments.dropHere")} onFiles={addedFiles.addFiles}>
      <form ref={formRef} className={formStyles.form} onSubmit={submitForm} noValidate>
        {header}
        <Field required label={t("activities.form.occurredAt")} error={errorFor("occurredAt")}>
          <DateInput value={values.occurredAt} onValueChange={setValue("occurredAt")} withTime />
        </Field>
        {fields.includes("appointmentAt") && (
          <Field label={t("activities.form.appointmentAt")}>
            <DateInput
              value={values.appointmentAt}
              onValueChange={setValue("appointmentAt")}
              withTime
              clearable
              clearLabel={clearLabel}
            />
          </Field>
        )}
        {fields.includes("dueDate") && (
          <Field label={t("activities.form.dueDate")}>
            <DateInput
              value={values.dueDate}
              onValueChange={setValue("dueDate")}
              clearable
              clearLabel={clearLabel}
            />
          </Field>
        )}
        {fields.includes("responseDeadline") && (
          <Field label={t("activities.form.responseDeadline")}>
            <DateInput
              value={values.responseDeadline}
              onValueChange={setValue("responseDeadline")}
              clearable
              clearLabel={clearLabel}
            />
          </Field>
        )}
        {fields.includes("terms") && (
          <TermsField terms={values.terms} onChange={setValue("terms")} />
        )}
        <NotesField
          value={values.notes}
          onValueChange={setValue("notes")}
          error={errorFor("notes")}
        />
        <AttachmentList
          attachments={values.attachments}
          uploads={addedFiles.uploads}
          error={addedFiles.error}
          onChange={updateAttachments}
        />
        {save.isError && (
          <ErrorMessage>{saveErrorText(save.error, t("activities.form.saveError"))}</ErrorMessage>
        )}
        {secondaryAction ? (
          <div className={formStyles.actions}>
            {secondaryAction}
            {submitButton}
          </div>
        ) : (
          submitButton
        )}
      </form>
    </DropZone>
  );
}
