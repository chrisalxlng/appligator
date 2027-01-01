import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import styles from "./HomeLink.module.css";

interface HomeLinkProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function HomeLink({ children, className, onClick }: HomeLinkProps) {
  const { t } = useTranslation();

  return (
    <Link
      to="/app"
      onClick={onClick}
      aria-label={t("brand.homeLink")}
      className={`${styles.homeLink} ${className ?? ""}`}
    >
      {children}
    </Link>
  );
}
