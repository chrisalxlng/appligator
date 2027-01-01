import { Badge } from "@appligator/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../auth/useAuth.ts";
import styles from "./DemoButton.module.css";
import { DemoDrawer } from "./DemoDrawer.tsx";

/** Marks the demo mode and explains it on click. */
export function DemoButton() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  if (!user.isDemo) return null;
  return (
    <>
      <button
        type="button"
        className={styles.button}
        aria-label={t("demo.explain")}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
      >
        <Badge tone="info">{t("demo.label")}</Badge>
      </button>
      <DemoDrawer open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}
