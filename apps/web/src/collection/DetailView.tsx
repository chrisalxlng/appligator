import type { Icon } from "@tabler/icons-react";
import { createContext, useContext, useId, type ReactNode, type Ref } from "react";
import { useTranslation } from "react-i18next";
import styles from "./DetailView.module.css";
import a11y from "../styles/visuallyHidden.module.css";

export const DetailTitleRefContext = createContext<Ref<HTMLElement> | undefined>(undefined);

interface DetailViewProps {
  subtitle: string;
  title: string;
  headingLevel?: 1 | 2;
  actions?: ReactNode;
  properties: ReactNode;
  children?: ReactNode;
}

export function DetailView({
  subtitle,
  title,
  headingLevel = 2,
  actions,
  properties,
  children,
}: DetailViewProps) {
  const Heading = `h${headingLevel}` as const;
  const titleRef = useContext(DetailTitleRefContext);

  return (
    <article className={styles.detail}>
      <header ref={titleRef} className={styles.header}>
        <p className={styles.subtitle}>{subtitle}</p>
        <Heading className={styles.title}>{title}</Heading>
      </header>
      {actions}
      <dl className={`${styles.properties} ${styles.meta}`}>{properties}</dl>
      {children}
    </article>
  );
}

export function PropertyList({ children }: { children: ReactNode }) {
  return <dl className={styles.properties}>{children}</dl>;
}

interface PropertyProps {
  icon: Icon;
  label: string;
  children: ReactNode;
}

export function Property({ icon: PropertyIcon, label, children }: PropertyProps) {
  return (
    <div className={styles.property}>
      <dt className={styles.propertyLabel}>
        <PropertyIcon size={20} stroke={2} aria-hidden />
        <span className={styles.propertyLabelText}>{label}</span>
      </dt>
      <dd className={styles.propertyValue}>{children}</dd>
    </div>
  );
}

export function NotSpecified() {
  const { t } = useTranslation();

  return (
    <>
      <span aria-hidden>—</span>
      <span className={a11y.visuallyHidden}>{t("common.notSpecified")}</span>
    </>
  );
}

interface SectionProps {
  title: string;
  headingLevel?: 2 | 3;
  action?: ReactNode;
  children: ReactNode;
}

export function Section({ title, headingLevel = 3, action, children }: SectionProps) {
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;

  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <div className={styles.sectionHeader}>
        <Heading id={titleId} className={styles.sectionTitle}>
          {title}
        </Heading>
        {action}
      </div>
      {children}
    </section>
  );
}
