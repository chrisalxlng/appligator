import { Link, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import styles from "./HomeLink.module.css";

interface HomeLinkProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

/** Outside the app, the home page is the landing page, which needs no login. */
export function useHomePath() {
  return useLocation({
    select: ({ pathname }) => (/^\/app(\/|$)/.test(pathname) ? "/app" : "/"),
  });
}

export function HomeLink({ children, className, onClick }: HomeLinkProps) {
  const { t } = useTranslation();

  return (
    <Link
      to={useHomePath()}
      onClick={onClick}
      aria-label={t("brand.homeLink")}
      className={`${styles.homeLink} ${className ?? ""}`}
    >
      {children}
    </Link>
  );
}
