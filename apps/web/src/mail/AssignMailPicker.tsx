import {
  attachmentFromMail,
  type ActivityType,
  type ApplicationStatus,
  type MailMessage,
} from "@appligator/shared";
import {
  Button,
  Drawer,
  ErrorMessage,
  SpinnerCircle,
  useInfoToast,
  useSuccessToast,
} from "@appligator/ui";
import { IconLink, IconMailQuestion, IconPlus } from "@tabler/icons-react";
import { useRef, useState, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { ActivityForm } from "../activities/ActivityForm.tsx";
import { useActivities } from "../activities/activityQueries.ts";
import { rankActivityTypes } from "../activities/activityRelevance.ts";
import { ActivityTypePicker } from "../activities/ActivityTypePicker.tsx";
import { useAiSettings } from "../ai/aiQueries.ts";
import { useApplicationSearch } from "../applications/applicationQueries.ts";
import { useApplicationStatus } from "../applications/useApplicationStatus.ts";
import { PickerOption } from "../picker/PickerOption.tsx";
import { PickerPopup } from "../picker/PickerPopup.tsx";
import { PickerSearchList } from "../picker/PickerSearchList.tsx";
import { usePickerSearch } from "../picker/usePickerSearch.ts";
import styles from "./AssignMailPicker.module.css";
import {
  useAssignMailMessage,
  useAssignMailMessageAutomatically,
  useMailAccount,
} from "./mailQueries.ts";

export function AssignMailPicker({ message }: { message: MailMessage }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [application, setApplication] = useState<{ id: string | null; open: boolean }>({
    id: null,
    open: false,
  });

  function select(applicationId: string) {
    setOpen(false);
    setApplication({ id: applicationId, open: true });
  }

  return (
    <>
      <Button ref={buttonRef} onClick={() => setOpen(true)}>
        <IconLink size={20} stroke={2.4} aria-hidden />
        {t("emails.assign.action")}
      </Button>
      <PickerPopup
        title={t("emails.assign.action")}
        open={open}
        onOpenChange={setOpen}
        inputRef={inputRef}
        buttonRef={buttonRef}
        nextDrawerOpen={application.open}
      >
        <ApplicationSearch
          message={message}
          inputRef={inputRef}
          onSelect={select}
          onAssignedAutomatically={() => setOpen(false)}
        />
      </PickerPopup>
      <AssignActivityDrawer
        message={message}
        applicationId={application.id}
        open={application.open}
        onOpenChange={(nextOpen) => setApplication((current) => ({ ...current, open: nextOpen }))}
        finalFocus={buttonRef}
      />
    </>
  );
}

interface ApplicationSearchProps {
  message: MailMessage;
  inputRef: RefObject<HTMLInputElement | null>;
  onSelect: (applicationId: string) => void;
  onAssignedAutomatically: () => void;
}

type AssignOption = { kind: "automatic" } | ({ kind: "application" } & ApplicationOption);

interface ApplicationOption {
  id: string;
  company: string;
  position: string;
  status: ApplicationStatus;
}

function ApplicationSearch({
  message,
  inputRef,
  onSelect,
  onAssignedAutomatically,
}: ApplicationSearchProps) {
  const { t } = useTranslation();
  const applicationStatus = useApplicationStatus();
  const { data: account } = useMailAccount();
  const { data: aiSettings } = useAiSettings();
  const usesAi = Boolean(account?.aiAssignment && aiSettings);
  const pickerSearch = usePickerSearch();
  const { debouncedSearch } = pickerSearch;
  const applications = useApplicationSearch(debouncedSearch);
  const assignAutomatically = useAssignMailMessageAutomatically(message.id);
  const showSuccess = useSuccessToast();
  const showInfo = useInfoToast();

  // Looking at the email again only makes sense before the user searches for something else.
  const options: AssignOption[] = [
    ...(debouncedSearch ? [] : [{ kind: "automatic" as const }]),
    ...(applications.data ?? []).map((application) => ({
      kind: "application" as const,
      ...application,
    })),
  ];

  function choose(option: AssignOption) {
    if (option.kind === "application") return onSelect(option.id);
    if (assignAutomatically.isPending) return;

    assignAutomatically.mutate(undefined, {
      onSuccess: ({ outcome }) => {
        onAssignedAutomatically();
        // The notification about automatically assigned emails already announces this one.
        if (outcome === "assigned") return;
        if (outcome === "unassigned") showInfo(t("emails.autoAssign.unassigned"), IconMailQuestion);
        else showSuccess(t(`emails.autoAssign.${outcome}`));
      },
    });
  }

  return (
    <div className={styles.content}>
      {assignAutomatically.isError && (
        <ErrorMessage className={styles.error}>{t("emails.autoAssign.error")}</ErrorMessage>
      )}
      <PickerSearchList
        items={options}
        pickerSearch={pickerSearch}
        onSelect={choose}
        itemKey={(option) => (option.kind === "automatic" ? "automatic" : option.id)}
        renderItem={(option) =>
          option.kind === "automatic" ? (
            <span className={styles.automatic}>
              <span className={styles.automaticText}>
                <PickerOption
                  title={t("emails.autoAssign.action")}
                  meta={t(
                    usesAi
                      ? "emails.autoAssign.descriptionWithAi"
                      : "emails.autoAssign.description",
                  )}
                />
              </span>
              {assignAutomatically.isPending && <SpinnerCircle size={20} />}
            </span>
          ) : (
            <PickerOption
              title={option.position}
              meta={`${option.company} • ${applicationStatus(option.status).label}`}
            />
          )
        }
        inputLabel={t("emails.assign.search")}
        placeholder={t("emails.assign.searchPlaceholder")}
        listLabel={t("emails.assign.action")}
        inputRef={inputRef}
        results={applications}
        texts={{
          loading: t("emails.assign.loading"),
          loadError: t("emails.assign.loadError", { returnObjects: true }),
          noMatches: t("emails.assign.noMatches", { search: debouncedSearch }),
          empty: t("emails.assign.noApplications", { returnObjects: true }),
        }}
      />
    </div>
  );
}

interface AssignActivityDrawerProps {
  message: MailMessage;
  applicationId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  finalFocus: RefObject<HTMLElement | null>;
}

function AssignActivityDrawer({
  message,
  applicationId,
  open,
  onOpenChange,
  finalFocus,
}: AssignActivityDrawerProps) {
  const { t } = useTranslation();
  const showSuccess = useSuccessToast();
  const [type, setType] = useState<{ value: ActivityType | null; open: boolean }>({
    value: null,
    open: false,
  });

  return (
    <Drawer
      title={t("activities.form.addTitle")}
      closeLabel={t("common.close")}
      open={open}
      onOpenChange={onOpenChange}
      finalFocus={finalFocus}
    >
      {applicationId && (
        <RankedActivityTypePicker
          applicationId={applicationId}
          onSelect={(value) => setType({ value, open: true })}
        />
      )}
      <Drawer
        title={type.value ? t(`activities.types.${type.value}.label`) : ""}
        closeLabel={t("common.close")}
        open={type.open}
        onOpenChange={(nextOpen) => setType((current) => ({ ...current, open: nextOpen }))}
      >
        {applicationId && type.value && (
          <AssignForm
            key={`${applicationId}-${type.value}`}
            message={message}
            applicationId={applicationId}
            type={type.value}
            onSaved={() => {
              setType((current) => ({ ...current, open: false }));
              onOpenChange(false);
              showSuccess(t("activities.toast.added"));
            }}
          />
        )}
      </Drawer>
    </Drawer>
  );
}

function RankedActivityTypePicker({
  applicationId,
  onSelect,
}: {
  applicationId: string;
  onSelect: (type: ActivityType) => void;
}) {
  const activities = useActivities(applicationId);

  return (
    <ActivityTypePicker
      rankedTypes={rankActivityTypes((activities.data ?? []).map(({ type }) => type))}
      onSelect={onSelect}
    />
  );
}

interface AssignFormProps {
  message: MailMessage;
  applicationId: string;
  type: ActivityType;
  onSaved: () => void;
}

function AssignForm({ message, applicationId, type, onSaved }: AssignFormProps) {
  const { t } = useTranslation();
  const assign = useAssignMailMessage(message.id, applicationId);

  return (
    <ActivityForm
      type={type}
      prefill={{
        occurredAt: message.sentAt ?? message.createdAt,
        attachments: [attachmentFromMail(message)],
      }}
      save={assign}
      onSaved={onSaved}
      submit={{ label: t("activities.form.add"), icon: IconPlus }}
    />
  );
}
