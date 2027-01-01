import type { Phase } from "@appligator/shared";
import { IconBriefcase2, IconCalendar, IconInbox, IconRocket } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { PhaseActivitySections } from "../activities/PhaseActivitySections.tsx";
import { DetailView, Property } from "../collection/DetailView.tsx";
import { formatDate } from "../details/format.ts";
import { FirstSteps } from "../onboarding/FirstSteps.tsx";
import { PhaseFlowSection } from "../overview/PhaseFlowSection.tsx";
import { PhaseActions } from "../phases/PhaseActions.tsx";
import { PhaseContent } from "../phases/PhaseContent.tsx";
import { usePhaseName } from "../phases/usePhaseName.ts";
import { usePhasePeriod } from "../phases/usePhasePeriod.ts";
import { DocumentTitle } from "../shell/DocumentTitle.tsx";
import styles from "./HomePage.module.css";
import { Page } from "./Page.tsx";

export function HomePage() {
  const { t } = useTranslation();
  const title = t("navigation.home");

  return (
    <PhaseContent title={title}>
      {(phase) => (
        <Page key={phase.id} title={title} hideHeader className={styles.page}>
          <DocumentTitle title={title} />
          <PhaseOverview phase={phase} />
          <FirstSteps phase={phase} />
          <PhaseFlowSection phase={phase} />
          {!phase.completedAt && <PhaseActivitySections phase={phase} />}
        </Page>
      )}
    </PhaseContent>
  );
}

function PhaseOverview({ phase }: { phase: Phase }) {
  const { t, i18n } = useTranslation();
  const { startedAt, completedAt } = phase;
  const period = usePhasePeriod()(phase);

  return (
    <DetailView
      headingLevel={1}
      subtitle={t(completedAt ? "phases.archivedPhase" : "phases.activePhase")}
      title={usePhaseName()(phase)}
      actions={<PhaseActions phase={phase} />}
      properties={
        <>
          {completedAt ? (
            <Property icon={IconCalendar} label={t("phases.properties.period")}>
              {period}
            </Property>
          ) : (
            <Property icon={IconRocket} label={t("phases.properties.start")}>
              {formatDate(startedAt, i18n.language, "long")}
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
