import type { Application } from "@appligator/shared";
import { Badge, LinkChip } from "@appligator/ui";
import { IconBriefcase2, IconCalendar, IconTag } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ActivityLog } from "../activities/ActivityLog.tsx";
import { NextStepHint } from "../activities/NextStepHint.tsx";
import { DetailView, NotSpecified, Property } from "../collection/DetailView.tsx";
import { DetailsSection } from "../details/DetailsSection.tsx";
import { formatDate } from "../details/format.ts";
import { useIsPhaseCompleted } from "../phases/PhaseSelection.tsx";
import { useSelectPhaseOf } from "../phases/useSelectPhaseOf.ts";
import { ApplicationActions } from "./ApplicationActions.tsx";
import { useMarkApplicationViewed } from "./applicationQueries.ts";
import { useApplicationStatus } from "./useApplicationStatus.ts";

export function ApplicationDetail({ application }: { application: Application }) {
  const { t, i18n } = useTranslation();
  const status = useApplicationStatus()(application.status);
  useMarkApplicationViewed(application);
  useSelectPhaseOf(application);
  const isArchived = useIsPhaseCompleted(application.phaseId);

  return (
    <DetailView
      subtitle={application.company}
      title={application.position}
      actions={!isArchived && <ApplicationActions application={application} />}
      properties={
        <>
          <Property icon={IconTag} label={t("applications.properties.status")}>
            <Badge tone={status.tone}>{status.label}</Badge>
          </Property>
          <Property icon={IconCalendar} label={t("applications.properties.appliedAt")}>
            {application.appliedAt ? (
              formatDate(application.appliedAt, i18n.language, "long")
            ) : (
              <NotSpecified />
            )}
          </Property>
          <Property icon={IconBriefcase2} label={t("applications.properties.job")}>
            <LinkChip
              render={<Link to="/app/jobs/$jobId" params={{ jobId: application.job.id }} />}
            >
              {application.job.position}
            </LinkChip>
          </Property>
        </>
      }
    >
      {!isArchived && <NextStepHint application={application} />}
      <DetailsSection details={application} />
      <ActivityLog application={application} readOnly={isArchived} />
    </DetailView>
  );
}
