import type { MailMessage } from "@appligator/shared";
import { Badge, LinkChip } from "@appligator/ui";
import {
  IconCalendarEvent,
  IconFolder,
  IconInbox,
  IconPaperclip,
  IconTag,
  IconUser,
  IconUsers,
} from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { EmailBody } from "../attachments/EmailBody.tsx";
import { DetailView, NotSpecified, Property } from "../collection/DetailView.tsx";
import { formatDateTime } from "../details/format.ts";
import { useActivePhase } from "../phases/PhaseSelection.tsx";
import { useSelectPhaseOf } from "../phases/useSelectPhaseOf.ts";
import { counterpartOf } from "./counterpartOf.ts";
import { MailMessageActions } from "./MailMessageActions.tsx";
import { MailSuggestionHint } from "./MailSuggestionHint.tsx";
import { useMailMessageBadge } from "./useMailMessageStatus.ts";

export function MailMessageDetail({ message }: { message: MailMessage }) {
  const { t, i18n } = useTranslation();
  const status = useMailMessageBadge()(message);
  const activePhase = useActivePhase();
  useSelectPhaseOf({ phaseId: message.application?.phaseId ?? activePhase?.id });

  return (
    <DetailView
      subtitle={counterpartOf(message)}
      title={message.subject || t("attachments.email.noSubject")}
      actions={<MailMessageActions message={message} />}
      properties={
        <>
          <Property icon={IconTag} label={t("emails.properties.status")}>
            <Badge tone={status.tone}>{status.label}</Badge>
          </Property>
          {message.application && (
            <Property icon={IconInbox} label={t("emails.properties.application")}>
              <LinkChip
                render={
                  <Link
                    to="/app/applications/$applicationId"
                    params={{ applicationId: message.application.id }}
                  />
                }
              >
                {message.application.position}
              </LinkChip>
            </Property>
          )}
          <Property icon={IconUser} label={t("attachments.email.from")}>
            {message.from || <NotSpecified />}
          </Property>
          <Property icon={IconUsers} label={t("attachments.email.to")}>
            {message.to || <NotSpecified />}
          </Property>
          <Property icon={IconCalendarEvent} label={t("attachments.email.sentAt")}>
            {message.sentAt ? formatDateTime(message.sentAt, i18n.language) : <NotSpecified />}
          </Property>
          <Property icon={IconFolder} label={t("emails.properties.folder")}>
            {t(`emails.folders.${message.folder}`)}
          </Property>
          {message.attachmentCount > 0 && (
            <Property icon={IconPaperclip} label={t("emails.properties.attachments")}>
              {t("emails.filesNotImported", { count: message.attachmentCount })}
            </Property>
          )}
        </>
      }
    >
      {message.status === "pending" && message.suggestion && (
        <MailSuggestionHint message={message} suggestion={message.suggestion} />
      )}
      <EmailBody html={message.body} />
    </DetailView>
  );
}
