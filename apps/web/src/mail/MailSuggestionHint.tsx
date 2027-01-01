import { activityInputFromMail, type MailMessage } from "@appligator/shared";
import { Button, ErrorMessage, Hint, useSuccessToast } from "@appligator/ui";
import { IconSparkles } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { useSaveErrorText } from "../demo/useSaveErrorText.ts";
import { useAssignMailMessage } from "./mailQueries.ts";

interface MailSuggestionHintProps {
  message: MailMessage;
  suggestion: NonNullable<MailMessage["suggestion"]>;
}

export function MailSuggestionHint({
  message,
  suggestion: { application, activityType, ...dates },
}: MailSuggestionHintProps) {
  const { t } = useTranslation();
  const saveErrorText = useSaveErrorText();
  const assign = useAssignMailMessage(message.id, application.id);
  const showSuccess = useSuccessToast();

  function accept() {
    // The refetched email removes this hint, which would drop the callbacks of mutate.
    void assign
      .mutateAsync(activityInputFromMail(activityType, message, message.createdAt, dates))
      .then(
        () => showSuccess(t("activities.toast.added")),
        () => {},
      );
  }

  return (
    <>
      <Hint
        tone="highlight"
        icon={<IconSparkles size={20} stroke={2} aria-hidden />}
        title={t("emails.suggestion.label")}
        description={t("emails.suggestion.description", {
          type: t(`activities.types.${activityType}.label`),
          position: application.position,
        })}
        action={
          <Button variant="highlightSecondary" pending={assign.isPending} onClick={accept}>
            {t("emails.suggestion.accept")}
          </Button>
        }
      />
      {assign.isError && (
        <ErrorMessage>{saveErrorText(assign.error, t("emails.suggestion.error"))}</ErrorMessage>
      )}
    </>
  );
}
