import type { JobStatus, Phase } from "@appligator/shared";
import { Button } from "@appligator/ui";
import { IconPlus } from "@tabler/icons-react";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CardList } from "../collection/CardList.tsx";
import { CollectionPage } from "../collection/CollectionPage.tsx";
import { StatusFilter } from "../collection/StatusFilter.tsx";
import { usePinnedCollapsed } from "../collection/usePinnedCollapsed.ts";
import { useStatusFilter } from "../collection/useStatusFilter.ts";
import { JobFormDrawer } from "../jobs/JobFormDrawer.tsx";
import { useJobs, useJobStatusCounts } from "../jobs/jobQueries.ts";
import { useJobStatus } from "../jobs/useJobStatus.ts";
import { PhaseContent } from "../phases/PhaseContent.tsx";
import { ShortcutTooltip } from "../shortcuts/ShortcutTooltip.tsx";
import { useAltShortcut } from "../shortcuts/useAltShortcut.ts";
import { useShortcutHints } from "../shortcuts/useShortcutHints.ts";

export function JobsPage() {
  const { t } = useTranslation();

  return (
    <PhaseContent title={t("navigation.jobs")}>
      {(phase) => <JobsOfPhase key={phase.id} phase={phase} />}
    </PhaseContent>
  );
}

function JobsOfPhase({ phase }: { phase: Phase }) {
  const { t } = useTranslation();
  const isActive = phase.completedAt === null;
  const [pinnedCollapsed, setPinnedCollapsed] = usePinnedCollapsed("jobs");
  const navigate = useNavigate();
  const { jobId } = useParams({ strict: false });
  const statusCounts = useJobStatusCounts(phase.id);
  const [status, setStatus] = useStatusFilter<JobStatus>(statusCounts.data);
  const jobs = useJobs(phase.id, status);
  const jobStatus = useJobStatus();
  const [isAdding, setIsAdding] = useState(false);
  const shortcutHints = useShortcutHints();
  useAltShortcut("N", () => setIsAdding(isActive));

  return (
    <CollectionPage
      title={t("navigation.jobs")}
      texts={{
        loading: t("jobs.loading"),
        loadingMore: t("jobs.loadingMore"),
        loadError: t("jobs.loadError", { returnObjects: true }),
        loadMoreError: t("jobs.loadMoreError", { returnObjects: true }),
        empty: t(isActive ? "jobs.empty" : "jobs.emptyArchive", { returnObjects: true }),
      }}
      query={jobs}
      openedId={jobId}
      action={
        isActive && (
          <ShortcutTooltip hint={shortcutHints?.alt("N")}>
            <Button onClick={() => setIsAdding(true)} aria-keyshortcuts="Alt+N">
              <IconPlus size={20} stroke={2.4} aria-hidden />
              {t("jobs.add")}
            </Button>
          </ShortcutTooltip>
        )
      }
      filter={
        <StatusFilter
          counts={statusCounts.data ?? []}
          selected={status}
          onSelect={setStatus}
          statusLabel={(status) => jobStatus(status).label}
        />
      }
      renderList={(items, onEndReached) => (
        <CardList
          items={items}
          openedId={jobId}
          status={(job) => jobStatus(job.status)}
          renderLink={(job, props) => (
            <Link to="/app/jobs/$jobId" params={{ jobId: job.id }} {...props} />
          )}
          pinnedCollapsed={pinnedCollapsed}
          onPinnedCollapsedChange={setPinnedCollapsed}
          onEndReached={onEndReached}
        />
      )}
    >
      <JobFormDrawer
        open={isAdding}
        onOpenChange={setIsAdding}
        onSaved={(job) => void navigate({ to: "/app/jobs/$jobId", params: { jobId: job.id } })}
      />
    </CollectionPage>
  );
}
