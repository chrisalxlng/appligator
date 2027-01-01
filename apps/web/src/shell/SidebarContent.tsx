import { Badge } from "@appligator/ui";
import { Link } from "@tanstack/react-router";
import { useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { usePendingMailCount } from "../mail/mailQueries.ts";
import { PhasePicker } from "../phases/PhasePicker.tsx";
import { ActiveIndicator } from "./ActiveIndicator.tsx";
import { Brand } from "./Brand.tsx";
import { Footer } from "./Footer.tsx";
import { useNavigationItems } from "./navigation.ts";
import styles from "./SidebarContent.module.css";
import { useActiveLinkRect } from "./useActiveLinkRect.ts";
import { UserMenu } from "./UserMenu.tsx";

interface SidebarContentProps {
  headerAction?: ReactNode;
  onNavigate?: () => void;
}

export function SidebarContent({ headerAction, onNavigate }: SidebarContentProps) {
  const { t } = useTranslation();
  const navRef = useRef<HTMLElement>(null);
  const navigationItems = useNavigationItems();
  const activeLinkRect = useActiveLinkRect(navRef, navigationItems.length);
  const pendingMailCount = usePendingMailCount();

  return (
    <div className={styles.content}>
      <div className={styles.header}>
        <Brand onClick={onNavigate} />
        {headerAction}
      </div>
      <nav ref={navRef} aria-label={t("navigation.label")} className={styles.nav}>
        <ActiveIndicator rect={activeLinkRect} className={styles.indicator} />
        {navigationItems.map(({ to, labelKey, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            className={styles.link}
            activeOptions={{ exact: to === "/app" }}
          >
            {({ isActive }) => (
              <>
                <Icon size={20} stroke={2.4} aria-hidden />
                {t(`navigation.${labelKey}`)}
                {to === "/app/emails" && !!pendingMailCount && (
                  <span className={styles.count}>
                    <Badge tone={isActive ? "active" : "info"}>{pendingMailCount}</Badge>
                  </span>
                )}
              </>
            )}
          </Link>
        ))}
      </nav>
      <div className={styles.bottom}>
        <div className={styles.buttons}>
          <UserMenu />
          <PhasePicker onSelected={onNavigate} />
        </div>
        <Footer />
      </div>
    </div>
  );
}
