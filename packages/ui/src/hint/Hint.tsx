import { useId, type ReactNode } from "react";
import styles from "./Hint.module.css";

export type HintTone = "highlight" | "info" | "destructive";

export interface HintProps {
  tone: HintTone;
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  dismissButton?: ReactNode;
  headingLevel?: 3 | 4;
}

export function Hint({
  tone,
  icon,
  title,
  description,
  action,
  dismissButton,
  headingLevel,
}: HintProps) {
  const titleId = useId();
  const Root = headingLevel ? "section" : "div";
  const Title = headingLevel ? (`h${headingLevel}` as const) : "p";

  return (
    <Root
      className={styles.hint}
      data-tone={tone}
      aria-labelledby={headingLevel ? titleId : undefined}
    >
      <div className={styles.content}>
        {icon}
        <div className={styles.text}>
          <Title id={titleId} className={styles.title}>
            {title}
          </Title>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        {dismissButton}
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </Root>
  );
}
