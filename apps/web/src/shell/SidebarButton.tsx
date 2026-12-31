import type { Icon } from "@tabler/icons-react";
import type { ComponentProps } from "react";
import styles from "./SidebarButton.module.css";

interface SidebarButtonProps extends Omit<ComponentProps<"button">, "aria-label"> {
  icon: Icon;
  label: string;
  title: string;
  subtitle?: string;
}

export function SidebarButton({
  icon: Icon,
  label,
  title,
  subtitle,
  ...props
}: SidebarButtonProps) {
  return (
    <button type="button" aria-label={label} className={styles.button} {...props}>
      <Icon size={20} stroke={2.4} className={styles.icon} aria-hidden />
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      </span>
    </button>
  );
}
