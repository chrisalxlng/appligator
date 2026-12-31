import type { Activity, Application } from "@appligator/shared";
import { Badge, RichText, Spinner } from "@appligator/ui";
import {
  IconArrowBackUp,
  IconCalendarEvent,
  IconChevronRight,
  IconId,
  IconNote,
  IconSend,
} from "@tabler/icons-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Property, PropertyList, Section } from "../collection/DetailView.tsx";
import { useDetails, type Detail } from "../details/DetailsSection.tsx";
import { formatDateTime, formatIsoDate } from "../details/format.ts";
import { AttachmentCards } from "../attachments/AttachmentCards.tsx";
import { LoadError } from "../loading/LoadError.tsx";
import { useActivities } from "./activityQueries.ts";
import { AdoptTermsHint } from "./AdoptTerms.tsx";
import styles from "./ActivityLog.module.css";
import { EditActivityDrawer } from "./EditActivityDrawer.tsx";
import { useActivityDateLabel } from "./useActivityDateLabel.ts";

interface ActivityLogProps {
  application: Application;
  readOnly: boolean;
}

export function ActivityLog({ application, readOnly }: ActivityLogProps) {
  const { t } = useTranslation();
  const activities = useActivities(application.id);

  return (
    <Section title={t("activities.title")}>
      {activities.isPending ? (
        <Spinner label={t("activities.loading")} />
      ) : activities.isLoadingError ? (
        <LoadError
          title={t("activities.loadError.title")}
          description={t("activities.loadError.description")}
          onRetry={() => void activities.refetch()}
          headingLevel={4}
        />
      ) : activities.data.length === 0 ? (
        <p className={styles.empty}>{t("activities.empty")}</p>
      ) : (
        <>
          {!readOnly && <AdoptTermsHint application={application} activities={activities.data} />}
          <ol className={styles.log}>
            {activities.data.map((activity, index) => (
              <ActivityEntry
                key={activity.id}
                application={application}
                activity={activity}
                activities={activities.data}
                isLatest={index === 0}
                readOnly={readOnly}
              />
            ))}
          </ol>
        </>
      )}
    </Section>
  );
}

function useActivityProperties(activity: Activity): Detail[] {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const terms = useDetails(activity.terms && { ...activity.terms, notes: "" });

  const entries: (Detail | false)[] = [
    Boolean(activity.terms?.position) && {
      key: "position",
      icon: IconId,
      label: t("activities.properties.position"),
      value: activity.terms!.position,
    },
    ...terms,
    activity.appointmentAt !== null && {
      key: "appointmentAt",
      icon: IconCalendarEvent,
      label: t("activities.properties.appointmentAt"),
      value: formatDateTime(activity.appointmentAt, locale),
    },
    activity.dueDate !== null && {
      key: "dueDate",
      icon: IconSend,
      label: t("activities.properties.dueDate"),
      value: formatIsoDate(activity.dueDate, locale),
    },
    activity.responseDeadline !== null && {
      key: "responseDeadline",
      icon: IconArrowBackUp,
      label: t("activities.properties.responseDeadline"),
      value: formatIsoDate(activity.responseDeadline, locale),
    },
    Boolean(activity.notes) && {
      key: "activityNotes",
      icon: IconNote,
      label: t("details.properties.notes"),
      value: <RichText html={activity.notes} />,
    },
  ];

  return entries.filter((entry) => entry !== false);
}

interface ActivityEntryProps {
  application: Application;
  activity: Activity;
  activities: Activity[];
  isLatest: boolean;
  readOnly: boolean;
}

function ActivityEntry({
  application,
  activity,
  activities,
  isLatest,
  readOnly,
}: ActivityEntryProps) {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const dateLabel = useActivityDateLabel()(activity.occurredAt);
  const properties = useActivityProperties(activity);
  const typeLabel = t(`activities.types.${activity.type}.label`);

  return (
    <li className={`${styles.entry} ${isLatest ? styles.latest : ""}`}>
      <div className={styles.header}>
        <div className={styles.heading}>
          <h4 className={styles.title}>{typeLabel}</h4>
          {activity.automatic && <Badge tone="highlight">{t("activities.automatic")}</Badge>}
        </div>
        {readOnly ? (
          <time dateTime={activity.occurredAt} className={styles.date}>
            {dateLabel}
          </time>
        ) : (
          <button
            type="button"
            className={styles.edit}
            aria-label={t("activities.edit", { date: dateLabel, type: typeLabel })}
            onClick={() => setIsEditing(true)}
          >
            <time dateTime={activity.occurredAt}>{dateLabel}</time>
            <IconChevronRight size={16} stroke={2} aria-hidden />
          </button>
        )}
      </div>
      {properties.length > 0 && (
        <div className={styles.properties}>
          <PropertyList>
            {properties.map(({ key, icon, label, value }) => (
              <Property key={key} icon={icon} label={label}>
                {value}
              </Property>
            ))}
          </PropertyList>
        </div>
      )}
      {activity.attachments.length > 0 && <AttachmentCards attachments={activity.attachments} />}
      <EditActivityDrawer
        application={application}
        activity={activity}
        activities={activities}
        open={isEditing}
        onOpenChange={setIsEditing}
      />
    </li>
  );
}
