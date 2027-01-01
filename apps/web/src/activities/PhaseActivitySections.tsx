import type { Phase } from "@appligator/shared";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Section } from "../collection/DetailView.tsx";
import sectionActionStyles from "../collection/sectionAction.module.css";
import { ActivitiesLoader } from "./ActivitiesLoader.tsx";
import { PastActivityList, UpcomingActivityList } from "./PhaseActivityList.tsx";
import {
  useNextActivities,
  useRecentActivities,
  useUpcomingDays,
  type ActivityKind,
} from "./phaseActivityQueries.ts";
import styles from "./PhaseActivitySections.module.css";
import { UpcomingDays } from "./UpcomingDays.tsx";

export function PhaseActivitySections({ phase }: { phase: Phase }) {
  return (
    <div className={styles.columns}>
      <UpcomingSection phaseId={phase.id} />
      <RecentSection phaseId={phase.id} />
    </div>
  );
}

function ShowAllLink({ show, section }: { show: ActivityKind; section: string }) {
  const { t } = useTranslation();
  const label = t("activities.overview.showAll");

  return (
    <Link
      to="/app/activities"
      search={{ show }}
      aria-label={`${section}: ${label}`}
      className={sectionActionStyles.sectionAction}
    >
      {label}
    </Link>
  );
}

function UpcomingSection({ phaseId }: { phaseId: string }) {
  const { t } = useTranslation();
  const title = t("activities.overview.upcoming");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const days = useUpcomingDays(phaseId);
  // The last step of the selected day may be done by now.
  const date =
    days.data?.find((day) => day.date === selectedDate && day.types.length > 0)?.date ?? null;
  const activities = useNextActivities(phaseId, date);
  const hasActivities = Boolean(activities.data?.length);

  return (
    <Section
      title={title}
      headingLevel={2}
      action={hasActivities && <ShowAllLink show="upcoming" section={title} />}
    >
      <ActivitiesLoader
        query={{
          data: days.data && activities.data && { days: days.data, activities: activities.data },
          isLoadingError: days.isLoadingError || activities.isLoadingError,
          refetch: () => Promise.all([days.refetch(), activities.refetch()]),
        }}
        headingLevel={3}
      >
        {(loaded) => (
          <>
            {hasActivities && (
              <UpcomingDays days={loaded.days} selected={date} onSelect={setSelectedDate} />
            )}
            <UpcomingActivityList activities={loaded.activities} />
          </>
        )}
      </ActivitiesLoader>
    </Section>
  );
}

function RecentSection({ phaseId }: { phaseId: string }) {
  const { t } = useTranslation();
  const title = t("activities.overview.recent");
  const activities = useRecentActivities(phaseId);
  const hasActivities = Boolean(activities.data?.length);

  return (
    <Section
      title={title}
      headingLevel={2}
      action={hasActivities && <ShowAllLink show="past" section={title} />}
    >
      <ActivitiesLoader query={activities} headingLevel={3}>
        {(loaded) => <PastActivityList activities={loaded} />}
      </ActivitiesLoader>
    </Section>
  );
}
