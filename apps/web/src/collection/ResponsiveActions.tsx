import type { ReactNode } from "react";
import { FloatingActions } from "../shell/FloatingActions.tsx";
import { useIsDesktop } from "../shell/useMediaQuery.ts";
import styles from "./ResponsiveActions.module.css";

interface ResponsiveActionsProps {
  primaryAction: ReactNode;
  secondaryAction?: ReactNode;
  menu?: ReactNode;
}

/** The primary action comes first on desktop and sits in the corner of the screen on mobile. */
export function ResponsiveActions({
  primaryAction,
  secondaryAction,
  menu,
}: ResponsiveActionsProps) {
  return useIsDesktop() ? (
    <div className={styles.actions}>
      {primaryAction}
      {secondaryAction}
      {menu}
    </div>
  ) : (
    <FloatingActions>
      {menu}
      {primaryAction}
    </FloatingActions>
  );
}
