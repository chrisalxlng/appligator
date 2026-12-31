import type { PhaseActivity } from "@appligator/shared";
import { Badge } from "@appligator/ui";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import logStyles from "./ActivityLog.module.css";
import styles from "./PhaseActivityList.module.css";
import type { UpcomingStep } from "./upcomingSteps.ts";
import { useActivityDateLabel } from "./useActivityDateLabel.ts";
import { useDueDateLabel } from "./useDueDateLabel.ts";

export function UpcomingStepList({ steps }: { steps: UpcomingStep[] }) {
  const { t } = useTranslation();
  const dueDateLabel = useDueDateLabel();

  if (steps.length === 0) {
    return <p className={logStyles.empty}>{t("activities.overview.noUpcoming")}</p>;
  }

  return (
    <ul className={logStyles.log}>
      {steps.map((step) => (
        <Entry
          key={step.activity.id}
          activity={step.activity}
          title={t(`activities.nextStep.${step.kind}.title`)}
          badge={
            step.timing === "overdue" &&
            step.kind !== "pastInterview" && (
              <Badge tone="negative">{t("activities.overview.overdue")}</Badge>
            )
          }
          date={dueDateLabel(step)}
        />
      ))}
    </ul>
  );
}

export function PastActivityList({ activities }: { activities: PhaseActivity[] }) {
  const { t } = useTranslation();
  const dateLabel = useActivityDateLabel();

  if (activities.length === 0) return <p className={logStyles.empty}>{t("activities.empty")}</p>;

  return (
    <ol className={logStyles.log}>
      {activities.map((activity) => (
        <Entry
          key={activity.id}
          activity={activity}
          title={t(`activities.types.${activity.type}.label`)}
          date={dateLabel(activity.occurredAt)}
        />
      ))}
    </ol>
  );
}

interface EntryProps {
  activity: PhaseActivity;
  title: string;
  badge?: ReactNode;
  date: string | null;
}

function Entry({ activity: { application }, title, badge, date }: EntryProps) {
  return (
    <li className={`${logStyles.entry} ${styles.entry}`}>
      <Link
        to="/applications/$applicationId"
        params={{ applicationId: application.id }}
        className={styles.link}
      >
        <span className={styles.text}>
          <span className={logStyles.heading}>
            <span className={logStyles.title}>{title}</span>
            {badge}
          </span>
          <span className={styles.application}>
            {application.company} • {application.position}
          </span>
        </span>
        {date && <span className={logStyles.date}>{date}</span>}
      </Link>
    </li>
  );
}
