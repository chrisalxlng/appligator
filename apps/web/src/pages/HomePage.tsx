import type { Phase } from "@appligator/shared";
import { IconBriefcase2, IconCalendar, IconInbox, IconRocket } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { DetailView, Property } from "../collection/DetailView.tsx";
import { formatDate } from "../details/format.ts";
import { ActivePhaseActions } from "../phases/PhaseActions.tsx";
import { PhaseContent } from "../phases/PhaseContent.tsx";
import { usePhaseName } from "../phases/usePhaseName.ts";
import { DocumentTitle } from "../shell/DocumentTitle.tsx";
import { Page } from "./Page.tsx";

export function HomePage() {
  const { t } = useTranslation();
  const title = t("navigation.home");

  return (
    <PhaseContent title={title}>
      {(phase) => (
        <Page title={title} hideHeader>
          <DocumentTitle title={title} />
          <PhaseOverview key={phase.id} phase={phase} />
        </Page>
      )}
    </PhaseContent>
  );
}

function PhaseOverview({ phase }: { phase: Phase }) {
  const { t, i18n } = useTranslation();
  const { startedAt, completedAt } = phase;
  const start = formatDate(startedAt, i18n.language, "long");

  return (
    <DetailView
      headingLevel={1}
      subtitle={t(completedAt ? "phases.archivedPhase" : "phases.activePhase")}
      title={usePhaseName()(phase)}
      actions={!completedAt && <ActivePhaseActions phase={phase} />}
      properties={
        <>
          {completedAt ? (
            <Property icon={IconCalendar} label={t("phases.properties.period")}>
              {start} – {formatDate(completedAt, i18n.language, "long")}
            </Property>
          ) : (
            <Property icon={IconRocket} label={t("phases.properties.start")}>
              {start}
            </Property>
          )}
          <Property icon={IconBriefcase2} label={t("phases.properties.jobs")}>
            {phase.jobCount}
          </Property>
          <Property icon={IconInbox} label={t("phases.properties.applications")}>
            {phase.applicationCount}
          </Property>
        </>
      }
    />
  );
}
