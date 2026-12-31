import type { MailMessageListItem, MailMessageStatus } from "@appligator/shared";
import type { BadgeTone } from "@appligator/ui";
import { useTranslation } from "react-i18next";

const tones: Record<MailMessageStatus, BadgeTone> = {
  pending: "info",
  autoAssigned: "highlight",
  assigned: "success",
  dismissed: "neutral",
};

export function useMailMessageStatus() {
  const { t } = useTranslation();
  return (status: MailMessageStatus) => ({
    label: t(`emails.status.${status}`),
    tone: tones[status],
  });
}

export function useMailMessageBadge() {
  const { t } = useTranslation();
  const messageStatus = useMailMessageStatus();
  return ({ status, hasSuggestion }: Pick<MailMessageListItem, "status" | "hasSuggestion">) =>
    status === "pending" && hasSuggestion
      ? { label: t("emails.suggestion.label"), tone: "highlight" as const }
      : messageStatus(status);
}
