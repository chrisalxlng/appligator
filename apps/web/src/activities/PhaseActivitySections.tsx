import type { Phase, PhaseActivity } from "@appligator/shared";
import { LinkButton, Spinner } from "@appligator/ui";
import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Section } from "../collection/DetailView.tsx";
import { LoadError } from "../loading/LoadError.tsx";
import { usePhaseActivities } from "../phases/phaseQueries.ts";
import { PastActivityList, UpcomingStepList } from "./PhaseActivityList.tsx";
import styles from "./PhaseActivitySections.module.css";
import { UpcomingDays } from "./UpcomingDays.tsx";
import { isDueOn, upcomingStepsOf } from "./upcomingSteps.ts";

const previewCount = 5;

export function PhaseActivitySections({ phase }: { phase: Phase }) {
  return (
    <PhaseActivities phase={phase}>
      {(activities) => (
        <>
          <UpcomingPreview activities={activities} />
          <PastPreview activities={activities} />
        </>
      )}
    </PhaseActivities>
  );
}

interface PhaseActivitiesProps {
  phase: Phase;
  children: (activities: PhaseActivity[]) => ReactNode;
}

export function PhaseActivities({ phase, children }: PhaseActivitiesProps) {
  const { t } = useTranslation();
  const activities = usePhaseActivities(phase.id);

  if (activities.isPending) return <Spinner label={t("activities.loading")} />;
  if (activities.isLoadingError) {
    return (
      <LoadError
        {...t("activities.loadError", { returnObjects: true })}
        onRetry={() => void activities.refetch()}
        headingLevel={2}
      />
    );
  }
  return children(activities.data);
}

function UpcomingPreview({ activities }: { activities: PhaseActivity[] }) {
  const { t } = useTranslation();
  const [day, setDay] = useState<Date | null>(null);
  const steps = upcomingStepsOf(activities);
  const stepsOfDay = day ? steps.filter((step) => isDueOn(step, day)) : [];
  const isFiltered = stepsOfDay.length > 0;

  return (
    <Section title={t("activities.overview.upcoming")} headingLevel={2}>
      {steps.length > 0 && (
        <UpcomingDays steps={steps} selected={isFiltered ? day : null} onSelect={setDay} />
      )}
      <UpcomingStepList steps={isFiltered ? stepsOfDay : steps.slice(0, previewCount)} />
      {steps.length > 0 && (
        <LinkButton
          variant="surface"
          className={styles.showAll}
          render={<Link to="/activities" search={{ show: "upcoming" }} />}
        >
          {t("activities.overview.showUpcoming")}
        </LinkButton>
      )}
    </Section>
  );
}

function PastPreview({ activities }: { activities: PhaseActivity[] }) {
  const { t } = useTranslation();

  return (
    <Section title={t("activities.overview.recent")} headingLevel={2}>
      <PastActivityList activities={activities.slice(0, previewCount)} />
      {activities.length > 0 && (
        <LinkButton
          variant="surface"
          className={styles.showAll}
          render={<Link to="/activities" search={{ show: "past" }} />}
        >
          {t("activities.overview.showPast")}
        </LinkButton>
      )}
    </Section>
  );
}
