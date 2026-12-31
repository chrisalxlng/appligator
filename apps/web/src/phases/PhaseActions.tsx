import type { Phase } from "@appligator/shared";
import { Button, ErrorMessage, IconButton, Menu, MenuItem, useSuccessToast } from "@appligator/ui";
import { IconDots, IconDownload, IconFlag, IconPencil } from "@tabler/icons-react";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ResponsiveActions } from "../collection/ResponsiveActions.tsx";
import { useSummaryDownload } from "../overview/useSummaryDownload.tsx";
import { CompletePhaseDialog } from "./CompletePhaseDialog.tsx";
import { EditPhaseDrawer } from "./EditPhaseDrawer.tsx";
import { useCompletePhase } from "./phaseQueries.ts";

export function PhaseActions({ phase }: { phase: Phase }) {
  const { t } = useTranslation();
  const { download, isAvailable, image } = useSummaryDownload(phase);

  return (
    <>
      {phase.completedAt === null ? (
        <ActivePhaseActions
          phase={phase}
          downloadItem={
            isAvailable && (
              <MenuItem
                icon={<IconDownload size={18} stroke={2} aria-hidden />}
                onClick={() => download.mutate()}
              >
                {t("overview.download")}
              </MenuItem>
            )
          }
        />
      ) : (
        isAvailable && (
          <ResponsiveActions
            primaryAction={
              <Button onClick={() => download.mutate()} pending={download.isPending}>
                <IconDownload size={20} stroke={2.4} aria-hidden />
                {t("overview.download")}
              </Button>
            }
          />
        )
      )}
      {download.isError && <ErrorMessage>{t("overview.downloadError")}</ErrorMessage>}
      {image}
    </>
  );
}

interface ActivePhaseActionsProps {
  phase: Phase;
  downloadItem: ReactNode;
}

function ActivePhaseActions({ phase, downloadItem }: ActivePhaseActionsProps) {
  const { t } = useTranslation();
  const complete = useCompletePhase(phase.id);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const showSuccess = useSuccessToast();

  function confirm() {
    // The refetched phase replaces these actions, which would drop the callbacks of mutate.
    void complete.mutateAsync().then(
      () => showSuccess(t("phases.toast.completed")),
      () => {},
    );
  }

  return (
    <>
      <ResponsiveActions
        primaryAction={
          <Button
            onClick={() => {
              complete.reset();
              setIsConfirming(true);
            }}
          >
            <IconFlag size={20} stroke={2.4} aria-hidden />
            {t("phases.complete.action")}
          </Button>
        }
        menu={
          <Menu
            trigger={
              <IconButton variant="surface" label={t("common.moreActions")}>
                <IconDots size={20} stroke={2.4} aria-hidden />
              </IconButton>
            }
          >
            <MenuItem
              icon={<IconPencil size={18} stroke={2} aria-hidden />}
              onClick={() => setIsEditing(true)}
            >
              {t("phases.edit")}
            </MenuItem>
            {downloadItem}
          </Menu>
        }
      />
      <EditPhaseDrawer phase={phase} open={isEditing} onOpenChange={setIsEditing} />
      <CompletePhaseDialog
        phase={phase}
        open={isConfirming}
        onOpenChange={setIsConfirming}
        onConfirm={confirm}
        mutation={complete}
      />
    </>
  );
}
