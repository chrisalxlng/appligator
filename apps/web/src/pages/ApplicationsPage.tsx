import type { ApplicationStatus, Phase } from "@appligator/shared";
import { Link, useParams } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { JobPicker } from "../applications/JobPicker.tsx";
import { useApplications, useApplicationStatusCounts } from "../applications/applicationQueries.ts";
import { useApplicationStatus } from "../applications/useApplicationStatus.ts";
import { CardList } from "../collection/CardList.tsx";
import { CollectionPage } from "../collection/CollectionPage.tsx";
import { StatusFilter } from "../collection/StatusFilter.tsx";
import { usePinnedCollapsed } from "../collection/usePinnedCollapsed.ts";
import { useStatusFilter } from "../collection/useStatusFilter.ts";
import { PhaseContent } from "../phases/PhaseContent.tsx";

export function ApplicationsPage() {
  const { t } = useTranslation();

  return (
    <PhaseContent title={t("navigation.applications")}>
      {(phase) => <ApplicationsOfPhase key={phase.id} phase={phase} />}
    </PhaseContent>
  );
}

function ApplicationsOfPhase({ phase }: { phase: Phase }) {
  const { t } = useTranslation();
  const isActive = phase.completedAt === null;
  const [pinnedCollapsed, setPinnedCollapsed] = usePinnedCollapsed("applications");
  const { applicationId } = useParams({ strict: false });
  const statusCounts = useApplicationStatusCounts(phase.id);
  const [status, setStatus] = useStatusFilter<ApplicationStatus>(statusCounts.data);
  const applications = useApplications(phase.id, status);
  const applicationStatus = useApplicationStatus();

  return (
    <CollectionPage
      title={t("navigation.applications")}
      texts={{
        loading: t("applications.loading"),
        loadingMore: t("applications.loadingMore"),
        loadError: t("applications.loadError", { returnObjects: true }),
        loadMoreError: t("applications.loadMoreError", { returnObjects: true }),
        empty: t(isActive ? "applications.empty" : "applications.emptyArchive", {
          returnObjects: true,
        }),
      }}
      query={applications}
      openedId={applicationId}
      action={isActive && <JobPicker />}
      filter={
        <StatusFilter
          counts={statusCounts.data ?? []}
          selected={status}
          onSelect={setStatus}
          statusLabel={(status) => applicationStatus(status).label}
        />
      }
      renderList={(items, onEndReached) => (
        <CardList
          items={items}
          openedId={applicationId}
          status={(application) => applicationStatus(application.status)}
          newHint={t("applications.newActivity")}
          renderLink={(application, props) => (
            <Link
              to="/app/applications/$applicationId"
              params={{ applicationId: application.id }}
              {...props}
            />
          )}
          pinnedCollapsed={pinnedCollapsed}
          onPinnedCollapsedChange={setPinnedCollapsed}
          onEndReached={onEndReached}
        />
      )}
    />
  );
}
