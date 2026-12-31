import type { Activity, Application } from "@appligator/shared";
import { Button } from "@appligator/ui";
import {
  IconArrowRight,
  IconCalendarEvent,
  IconClipboardText,
  IconContract,
  IconFiles,
  IconMessages,
  type Icon,
} from "@tabler/icons-react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { daysAgo, formatDate, formatDateTime, formatIsoDate } from "../details/format.ts";
import { useActivities } from "./activityQueries.ts";
import { followUps } from "./activityRelevance.ts";
import { AddActivityDrawer } from "./AddActivityDrawer.tsx";
import { EditActivityDrawer } from "./EditActivityDrawer.tsx";
import { nextStepOf, type NextStep } from "./nextStep.ts";
import styles from "./NextStepHint.module.css";

const icons: Record<NextStep["kind"], Icon> = {
  offer: IconContract,
  upcomingInterview: IconCalendarEvent,
  pastInterview: IconMessages,
  task: IconClipboardText,
  documents: IconFiles,
};

export function NextStepHint({ application }: { application: Application }) {
  const { data: activities = [] } = useActivities(application.id);
  const step = nextStepOf(activities);
  // Saving completes the step while its drawer is still open, so the drawer keeps its own step.
  const [opened, setOpened] = useState<{ step: NextStep; open: boolean } | null>(null);

  return (
    <>
      {step && <Hint step={step} onAction={() => setOpened({ step, open: true })} />}
      {opened && (
        <NextStepDrawer
          application={application}
          activities={activities}
          step={opened.step}
          open={opened.open}
          onOpenChange={(open) => setOpened({ ...opened, open })}
        />
      )}
    </>
  );
}

function useSinceLabel() {
  const { t, i18n } = useTranslation();

  return (isoDateTime: string) => {
    const days = daysAgo(isoDateTime);
    if (days === 0) return t("activities.nextStep.since.today");
    if (days === 1) return t("activities.nextStep.since.yesterday");
    return t("activities.nextStep.since.date", {
      date: formatDate(isoDateTime, i18n.language, "long"),
    });
  };
}

function useDescription({ kind, timing, activity }: NextStep) {
  const { t, i18n } = useTranslation();
  const sinceLabel = useSinceLabel();
  const { appointmentAt } = activity;
  const deadline = activity.responseDeadline ?? activity.dueDate;
  const date = appointmentAt
    ? formatDateTime(appointmentAt, i18n.language)
    : deadline && formatIsoDate(deadline, i18n.language);

  switch (kind) {
    case "offer":
      return t(`activities.nextStep.offer.${timing}`, {
        date,
        since: sinceLabel(activity.occurredAt),
      });
    case "task":
      return t(`activities.nextStep.task.${timing}`, { date });
    case "upcomingInterview":
      return t(`activities.nextStep.upcomingInterview.${date ? "due" : "undated"}`, { date });
    case "pastInterview":
    case "documents":
      return t(`activities.nextStep.${kind}.description`, { date });
  }
}

function Hint({ step, onAction }: { step: NextStep; onAction: () => void }) {
  const { t } = useTranslation();
  const titleId = useId();
  const description = useDescription(step);
  const StepIcon = icons[step.kind];
  const isOffer = step.kind === "offer";

  return (
    <section
      className={`${styles.hint} ${isOffer ? styles.highlight : styles.info}`}
      aria-labelledby={titleId}
    >
      <StepIcon size={20} stroke={2} aria-hidden />
      <h3 id={titleId} className={styles.title}>
        {t(`activities.nextStep.${step.kind}.title`)}
      </h3>
      <p className={styles.description}>{description}</p>
      <Button
        variant={isOffer ? "highlightSecondary" : "infoSecondary"}
        className={styles.action}
        onClick={onAction}
      >
        <IconArrowRight size={20} stroke={2.4} aria-hidden />
        {t(`activities.nextStep.${step.kind}.action`)}
      </Button>
    </section>
  );
}

interface NextStepDrawerProps {
  application: Application;
  activities: Activity[];
  step: NextStep;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function NextStepDrawer({ step: { kind, activity }, ...props }: NextStepDrawerProps) {
  const { t } = useTranslation();

  if (kind === "upcomingInterview") return <EditActivityDrawer {...props} activity={activity} />;

  return (
    <AddActivityDrawer
      {...props}
      title={t(`activities.nextStep.${kind}.action`)}
      types={followUps[activity.type]}
    />
  );
}
