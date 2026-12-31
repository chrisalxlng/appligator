import type { PhaseActivity } from "@appligator/shared";
import { getRouteApi } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { PastActivityList, UpcomingStepList } from "../activities/PhaseActivityList.tsx";
import { PhaseActivities } from "../activities/PhaseActivitySections.tsx";
import { upcomingStepsOf } from "../activities/upcomingSteps.ts";
import { Section } from "../collection/DetailView.tsx";
import { StatusFilter } from "../collection/StatusFilter.tsx";
import { PhaseContent } from "../phases/PhaseContent.tsx";
import { DocumentTitle } from "../shell/DocumentTitle.tsx";
import styles from "./ActivitiesPage.module.css";
import { Page } from "./Page.tsx";

const route = getRouteApi("/shell/activities");

export function ActivitiesPage() {
  const { t } = useTranslation();
  const title = t("navigation.activities");

  return (
    <PhaseContent title={title}>
      {(phase) => (
        <Page title={title} className={styles.page}>
          <DocumentTitle title={title} />
          <PhaseActivities phase={phase}>
            {(activities) => <FilteredActivities activities={activities} />}
          </PhaseActivities>
        </Page>
      )}
    </PhaseContent>
  );
}

function FilteredActivities({ activities }: { activities: PhaseActivity[] }) {
  const { t } = useTranslation();
  const { show = null } = route.useSearch();
  const navigate = route.useNavigate();
  const steps = upcomingStepsOf(activities);

  return (
    <>
      <StatusFilter
        counts={[
          { status: "upcoming", count: steps.length },
          { status: "past", count: activities.length },
        ]}
        selected={show}
        onSelect={(selected) =>
          void navigate({ search: { show: selected ?? undefined }, replace: true })
        }
        statusLabel={(status) => t(`activities.overview.filter.${status}`)}
      />
      {show !== "past" && (
        <Section title={t("activities.overview.upcoming")} headingLevel={2}>
          <UpcomingStepList steps={steps} />
        </Section>
      )}
      {show !== "upcoming" && (
        <Section title={t("activities.overview.past")} headingLevel={2}>
          <PastActivityList activities={activities} />
        </Section>
      )}
    </>
  );
}
