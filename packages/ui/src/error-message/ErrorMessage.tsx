import type { ReactNode } from "react";
import styles from "./ErrorMessage.module.css";

export interface ErrorMessageProps {
  size?: "medium" | "small";
  className?: string;
  children: ReactNode;
}

export function ErrorMessage({ size = "medium", className = "", children }: ErrorMessageProps) {
  return (
    <p role="alert" className={`${styles.errorMessage} ${className}`} data-size={size}>
      {children}
    </p>
  );
}
