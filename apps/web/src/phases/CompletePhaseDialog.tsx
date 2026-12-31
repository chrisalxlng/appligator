import type { Phase } from "@appligator/shared";
import { ConfirmDialog } from "@appligator/ui";
import { Trans, useTranslation } from "react-i18next";
import { useShortcutHints } from "../shortcuts/useShortcutHints.ts";
import { usePhaseName } from "./usePhaseName.ts";

interface CompletePhaseDialogProps {
  phase: Phase;
  startsNext?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  mutation: { isPending: boolean; isError: boolean };
}

export function CompletePhaseDialog({
  phase,
  startsNext = false,
  open,
  onOpenChange,
  onConfirm,
  mutation,
}: CompletePhaseDialogProps) {
  const { t } = useTranslation();
  const name = usePhaseName()(phase);
  const shortcutHints = useShortcutHints();
  const count = phase.pendingApplicationCount;

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("phases.complete.title")}
      description={
        <>
          <p>
            {t(startsNext ? "phases.complete.beforeNext" : "phases.complete.archive", { name })}
          </p>
          {count > 0 && (
            <p>
              <Trans
                i18nKey="phases.complete.pendingApplications"
                count={count}
                components={{ strong: <strong /> }}
              />
            </p>
          )}
          <p>{t("phases.complete.final")}</p>
        </>
      }
      confirmLabel={t("phases.complete.confirm")}
      cancelLabel={t("phases.complete.cancel")}
      onConfirm={onConfirm}
      pending={mutation.isPending}
      error={mutation.isError ? t("phases.complete.error") : undefined}
      confirmShortcutHint={shortcutHints?.submit}
    />
  );
}
