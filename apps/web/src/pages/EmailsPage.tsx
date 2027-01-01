import type { Phase } from "@appligator/shared";
import { Button, ErrorMessage, LinkButton, useInfoToast } from "@appligator/ui";
import { IconLock, IconMail, IconRefresh } from "@tabler/icons-react";
import { Link, useParams } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ApiError } from "../api/apiClient.ts";
import { useAuth } from "../auth/useAuth.ts";
import { CardList } from "../collection/CardList.tsx";
import { CollectionPage } from "../collection/CollectionPage.tsx";
import { StatusFilter } from "../collection/StatusFilter.tsx";
import { useStatusFilter } from "../collection/useStatusFilter.ts";
import {
  useMailAccount,
  useMailMessages,
  useMailMessageStatusCounts,
  useSyncMail,
} from "../mail/mailQueries.ts";
import { counterpartOf } from "../mail/counterpartOf.ts";
import { useMailDateLabel } from "../mail/useMailDateLabel.ts";
import { useMailMessageBadge, useMailMessageStatus } from "../mail/useMailMessageStatus.ts";
import { PhaseContent } from "../phases/PhaseContent.tsx";

export function EmailsPage() {
  const { t } = useTranslation();

  return (
    <PhaseContent title={t("navigation.emails")}>
      {(phase) => <EmailsOfPhase key={phase.id} phase={phase} />}
    </PhaseContent>
  );
}

function EmailsOfPhase({ phase }: { phase: Phase }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isActive = phase.completedAt === null;
  const { messageId } = useParams({ strict: false });
  const account = useMailAccount();
  const statusCounts = useMailMessageStatusCounts(phase.id);
  const [status, setStatus] = useStatusFilter(statusCounts.data);
  const messages = useMailMessages(phase.id, status);
  const messageStatus = useMailMessageStatus();
  const messageBadge = useMailMessageBadge();
  const mailDateLabel = useMailDateLabel();
  const sync = useSyncMail();
  const showInfo = useInfoToast();

  function retrieve() {
    if (user.isDemo) return showInfo(t("demo.restricted"), IconLock);
    sync.mutate(undefined, {
      onSuccess: ({ newMails }) => {
        if (newMails === 0) showInfo(t("emails.toast.noNewMails"), IconMail);
      },
    });
  }

  // The account tells why the mailbox couldn't be read, so only other failures need their own text.
  const syncFailed = sync.isError && !(sync.error instanceof ApiError && sync.error.status === 422);
  const syncError = account.data?.syncError
    ? t(`emails.syncError.${account.data.syncError}`)
    : syncFailed && t("emails.syncError.failed");

  function emptyTexts() {
    if (!isActive) return t("emails.emptyArchive", { returnObjects: true });
    if (account.data === null) return t("emails.noAccount", { returnObjects: true });
    if (syncError) return { title: t("emails.syncError.title"), description: syncError };
    return t("emails.empty", { returnObjects: true });
  }

  return (
    <CollectionPage
      title={t("navigation.emails")}
      texts={{
        loading: t("emails.loading"),
        loadingMore: t("emails.loadingMore"),
        loadError: t("emails.loadError", { returnObjects: true }),
        loadMoreError: t("emails.loadMoreError", { returnObjects: true }),
        empty: emptyTexts(),
      }}
      query={messages}
      openedId={messageId}
      action={
        isActive &&
        (account.data ? (
          <Button pending={sync.isPending} onClick={retrieve}>
            <IconRefresh size={20} stroke={2.4} aria-hidden />
            {t("emails.sync")}
          </Button>
        ) : (
          account.data === null && (
            <LinkButton render={<Link to="/app/settings" />}>
              {t("emails.noAccount.action")}
            </LinkButton>
          )
        ))
      }
      filter={
        <>
          {isActive && syncError && <ErrorMessage size="small">{syncError}</ErrorMessage>}
          <StatusFilter
            counts={statusCounts.data ?? []}
            selected={status}
            onSelect={setStatus}
            statusLabel={(status) => messageStatus(status).label}
          />
        </>
      }
      renderList={(items, onEndReached) => (
        <CardList
          items={items.map((message) => ({
            ...message,
            position: message.subject || t("attachments.email.noSubject"),
            company: counterpartOf(message),
            pinned: false,
            createdAt: message.sentAt ?? message.createdAt,
          }))}
          dateLabel={mailDateLabel}
          openedId={messageId}
          status={messageBadge}
          renderLink={(message, props) => (
            <Link to="/app/emails/$messageId" params={{ messageId: message.id }} {...props} />
          )}
          pinnedCollapsed={false}
          onPinnedCollapsedChange={() => {}}
          onEndReached={onEndReached}
        />
      )}
    />
  );
}
