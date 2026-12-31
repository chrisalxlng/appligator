import type { Phase } from "@appligator/shared";
import { Button, IconButton, Menu, MenuItem, useSuccessToast } from "@appligator/ui";
import { IconDots, IconFlag, IconPencil } from "@tabler/icons-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ResponsiveActions } from "../collection/ResponsiveActions.tsx";
import { CompletePhaseDialog } from "./CompletePhaseDialog.tsx";
import { EditPhaseDrawer } from "./EditPhaseDrawer.tsx";
import { useCompletePhase } from "./phaseQueries.ts";

export function ActivePhaseActions({ phase }: { phase: Phase }) {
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
