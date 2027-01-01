import { IconButton, SideDrawer } from "@appligator/ui";
import { IconMenu2 } from "@tabler/icons-react";
import { useState, type Ref } from "react";
import { useTranslation } from "react-i18next";
import { DemoButton } from "../demo/DemoButton.tsx";
import { usePendingMailCount } from "../mail/mailQueries.ts";
import styles from "./MobileBar.module.css";
import { ScrollToTop } from "./ScrollToTop.tsx";
import { SidebarContent } from "./SidebarContent.tsx";

interface MobileBarProps {
  floatingActionsRef: Ref<HTMLDivElement>;
}

export function MobileBar({ floatingActionsRef }: MobileBarProps) {
  const { t } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pendingMailCount = usePendingMailCount();

  return (
    <div className={styles.container}>
      <ScrollToTop scrollsWith="window" className={styles.scrollToTop} />
      <div className={styles.demoButton}>
        <DemoButton />
      </div>
      <div className={styles.menu}>
        <IconButton
          variant="surface"
          label={
            pendingMailCount
              ? t("navigation.openMenuWithCount", { count: pendingMailCount })
              : t("navigation.openMenu")
          }
          aria-haspopup="dialog"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(true)}
        >
          <IconMenu2 size={20} stroke={2.4} aria-hidden />
        </IconButton>
        {!!pendingMailCount && <span className={styles.count} aria-hidden />}
      </div>
      <div ref={floatingActionsRef} className={styles.floatingActions} />
      <SideDrawer
        title={t("navigation.menu")}
        closeLabel={t("common.close")}
        open={isMenuOpen}
        onOpenChange={setIsMenuOpen}
      >
        <SidebarContent onNavigate={() => setIsMenuOpen(false)} />
      </SideDrawer>
    </div>
  );
}
