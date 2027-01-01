import { ConfirmDialog, Drawer, type DrawerProps } from "@appligator/ui";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { useShortcutHints } from "../shortcuts/useShortcutHints.ts";
import { ReportUnsavedChangesContext } from "./useUnsavedChanges.ts";

interface FormDrawerProps extends Omit<DrawerProps, "trigger" | "closeLabel"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Asks before closing it discards the changes that its form reports with `useUnsavedChanges`. */
export function FormDrawer({ open, onOpenChange, children, ...props }: FormDrawerProps) {
  const { t } = useTranslation();
  const shortcutHints = useShortcutHints();
  const [hasChanges, setHasChanges] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const reportChanges = useCallback((changed: boolean) => {
    setHasChanges(changed);
    if (!changed) setIsConfirming(false);
  }, []);

  function requestOpenChange(nextOpen: boolean) {
    if (!nextOpen && hasChanges) setIsConfirming(true);
    else onOpenChange(nextOpen);
  }

  return (
    <Drawer closeLabel={t("common.close")} open={open} onOpenChange={requestOpenChange} {...props}>
      <ReportUnsavedChangesContext value={reportChanges}>{children}</ReportUnsavedChangesContext>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={t("unsavedChanges.title")}
        description={t("unsavedChanges.description")}
        confirmLabel={t("unsavedChanges.confirm")}
        cancelLabel={t("unsavedChanges.cancel")}
        onConfirm={() => {
          setIsConfirming(false);
          onOpenChange(false);
        }}
        confirmShortcutHint={shortcutHints?.submit}
      />
    </Drawer>
  );
}
