import type { PhaseActivity } from "@appligator/shared";
import { Badge } from "@appligator/ui";
import { IconChevronRight } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { daysAgo, formatDate, formatTime } from "../details/format.ts";
import logStyles from "./ActivityLog.module.css";
import toneStyles from "./ActivityTone.module.css";
import { activityToneOf } from "./activityTone.ts";
import { dueTimeOf } from "./nextStep.ts";
import styles from "./PhaseActivityList.module.css";
import type { UpcomingStep } from "./upcomingSteps.ts";
import { useActivityDateLabel } from "./useActivityDateLabel.ts";

function useDueDateLabel() {
  const { i18n } = useTranslation();

  return ({ activity }: UpcomingStep) => {
    const dueTime = dueTimeOf(activity);
    if (dueTime === null) return null;
    const date = formatDate(new Date(dueTime).toISOString(), i18n.language);
    return activity.appointmentAt
      ? `${date}, ${formatTime(activity.appointmentAt, i18n.language)}`
      : date;
  };
}

export function UpcomingStepList({ steps }: { steps: UpcomingStep[] }) {
  const { t } = useTranslation();
  const dueDateLabel = useDueDateLabel();

  if (steps.length === 0) {
    return <p className={logStyles.empty}>{t("activities.overview.noUpcoming")}</p>;
  }

  return (
    <ul className={styles.list}>
      {steps.map((step) => {
        const dueDate = dueDateLabel(step);
        const isMissed = step.timing === "overdue" && step.kind !== "pastInterview";
        return (
          <li key={step.activity.id}>
            <ActivityCard
              activity={step.activity}
              title={t(`activities.overview.steps.${step.kind}`)}
            >
              {dueDate && (
                <span className={styles.due}>
                  {dueDate}
                  {isMissed && <Badge tone="negative">{t("activities.overview.overdue")}</Badge>}
                </span>
              )}
            </ActivityCard>
          </li>
        );
      })}
    </ul>
  );
}

export function PastActivityList({ activities }: { activities: PhaseActivity[] }) {
  const { t, i18n } = useTranslation();
  const dateLabel = useActivityDateLabel();

  if (activities.length === 0) return <p className={logStyles.empty}>{t("activities.empty")}</p>;

  return (
    <ol className={logStyles.log}>
      {activities.map((activity, index) => (
        <li
          key={activity.id}
          className={`${logStyles.entry} ${styles.entry} ${index === 0 ? logStyles.latest : ""}`}
        >
          <ActivityCard
            activity={activity}
            title={t(`activities.types.${activity.type}.label`)}
            date={
              daysAgo(activity.occurredAt) === 0
                ? formatTime(activity.occurredAt, i18n.language)
                : dateLabel(activity.occurredAt)
            }
          />
        </li>
      ))}
    </ol>
  );
}

interface ActivityCardProps {
  activity: PhaseActivity;
  title: string;
  date?: string;
  children?: ReactNode;
}

function ActivityCard({ activity, title, date, children }: ActivityCardProps) {
  const { id, company, position } = activity.application;

  return (
    <Link to="/applications/$applicationId" params={{ applicationId: id }} className={styles.card}>
      <span
        className={`${styles.bar} ${toneStyles.tone}`}
        data-tone={activityToneOf(activity.type)}
        aria-hidden
      />
      <span className={styles.text}>
        <span className={styles.header}>
          <span className={styles.application}>
            {position} • {company}
          </span>
          {date && <span className={styles.date}>{date}</span>}
          <IconChevronRight size={16} stroke={2} className={styles.chevron} aria-hidden />
        </span>
        <span className={logStyles.title}>{title}</span>
        {children}
      </span>
    </Link>
  );
}
