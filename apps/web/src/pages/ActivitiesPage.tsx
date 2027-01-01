import type { Phase } from "@appligator/shared";
import { EmptyState } from "@appligator/ui";
import { getRouteApi } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ActivitiesLoader } from "../activities/ActivitiesLoader.tsx";
import { PastActivityList, UpcomingActivityList } from "../activities/PhaseActivityList.tsx";
import {
  usePhaseActivities,
  usePhaseActivityCounts,
  type ActivityKind,
} from "../activities/phaseActivityQueries.ts";
import emptyIllustration from "../assets/jobs-empty.svg";
import { EndTrigger } from "../collection/EndTrigger.tsx";
import { nextPageLoader, NextPageStatus } from "../collection/NextPageStatus.tsx";
import { OptionFilter } from "../collection/OptionFilter.tsx";
import { PhaseContent } from "../phases/PhaseContent.tsx";
import { DocumentTitle } from "../shell/DocumentTitle.tsx";
import styles from "./ActivitiesPage.module.css";
import { Page } from "./Page.tsx";

const route = getRouteApi("/shell/activities");
const kinds = ["upcoming", "past"] as const;
const lists = { upcoming: UpcomingActivityList, past: PastActivityList };

export function ActivitiesPage() {
  const { t } = useTranslation();
  const title = t("navigation.activities");

  return (
    <PhaseContent title={title}>
      {(phase) => (
        <Page key={phase.id} title={title} className={styles.page}>
          <DocumentTitle title={title} />
          <ActivitiesOfPhase phase={phase} />
        </Page>
      )}
    </PhaseContent>
  );
}

function ActivitiesOfPhase({ phase }: { phase: Phase }) {
  const { t } = useTranslation();
  const navigate = route.useNavigate();
  // Completing a phase ends all of its open steps.
  const { show = phase.completedAt ? "past" : "upcoming" } = route.useSearch();
  const { data: counts } = usePhaseActivityCounts(phase.id);

  return (
    <>
      <OptionFilter
        label={t("activities.overview.filter.label")}
        options={kinds.map((kind) => ({
          value: kind,
          count: counts?.[kind],
          label: t(`activities.overview.filter.${kind}`),
        }))}
        selected={show}
        onSelect={(kind) => void navigate({ search: { show: kind }, replace: true })}
      />
      <PagedActivities key={show} phaseId={phase.id} kind={show} />
    </>
  );
}

function PagedActivities({ phaseId, kind }: { phaseId: string; kind: ActivityKind }) {
  const { t } = useTranslation();
  const activities = usePhaseActivities(phaseId, kind);
  const loadMore = nextPageLoader(activities);
  const List = lists[kind];

  return (
    <ActivitiesLoader query={activities} headingLevel={2}>
      {(loaded) =>
        loaded.length === 0 ? (
          <div className={styles.empty}>
            <EmptyState
              illustration={<img src={emptyIllustration} alt="" width={210} height={281} />}
              title={t(`activities.overview.empty.${kind}.title`)}
              description={t(`activities.overview.empty.${kind}.description`)}
            />
          </div>
        ) : (
          <>
            <div className={styles.list}>
              <List activities={loaded} />
              {loadMore && <EndTrigger onReached={loadMore} />}
            </div>
            <NextPageStatus
              query={activities}
              texts={{
                loadingMore: t("activities.loadingMore"),
                loadMoreError: t("activities.loadMoreError", { returnObjects: true }),
              }}
            />
          </>
        )
      }
    </ActivitiesLoader>
  );
}
