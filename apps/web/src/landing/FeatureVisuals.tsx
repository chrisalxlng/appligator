import type { ActivityType, PhaseFlow } from "@appligator/shared";
import { Badge, Hint } from "@appligator/ui";
import { IconSparkles } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import toneStyles from "../activities/ActivityTone.module.css";
import { activityToneOf } from "../activities/activityTone.ts";
import { formatDate } from "../details/format.ts";
import { ResponsiveFlow } from "../overview/PhaseFlowSection.tsx";
import styles from "./FeatureVisuals.module.css";

export function CaptureVisual() {
  const { t } = useTranslation();

  return (
    <>
      <Hint
        tone="highlight"
        icon={<IconSparkles size={20} stroke={2} aria-hidden />}
        title={t("jobs.analysis.filled", { count: 6 })}
      />
      <div className={styles.card}>
        <div className={styles.text}>
          <span className={styles.title}>Senior Frontend Developer</span>
          <span className={styles.meta}>Nordlicht Software</span>
          <span className={styles.badges}>
            <Badge>{t("landing.sample.salary")}</Badge>
            <Badge>Hamburg</Badge>
            <Badge>{t("details.workModel.hybrid")}</Badge>
            <Badge>{t("landing.sample.vacation")}</Badge>
          </span>
        </div>
      </div>
    </>
  );
}

const sampleSteps: {
  type: ActivityType;
  step: "upcomingInterview" | "task" | "offer";
  application: string;
  daysFromNow: number;
}[] = [
  {
    type: "interviewScheduled",
    step: "upcomingInterview",
    application: "Full-Stack Developer • Kranich Mobility",
    daysFromNow: 1,
  },
  {
    type: "taskReceived",
    step: "task",
    application: "Frontend Developer • Tideway Health",
    daysFromNow: 3,
  },
  {
    type: "offerReceived",
    step: "offer",
    application: "Senior Frontend Developer • Nordlicht Software",
    daysFromNow: 5,
  },
];

function dateIn(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

export function StepsVisual() {
  const { t, i18n } = useTranslation();

  return sampleSteps.map(({ type, step, application, daysFromNow }) => (
    <div key={type} className={styles.card}>
      <span className={`${styles.bar} ${toneStyles.tone}`} data-tone={activityToneOf(type)} />
      <div className={styles.text}>
        <span className={styles.meta}>{application}</span>
        <span className={styles.title}>{t(`activities.overview.steps.${step}`)}</span>
        <span className={styles.meta}>{formatDate(dateIn(daysFromNow), i18n.language)}</span>
      </div>
    </div>
  ));
}

export function EmailsVisual() {
  const { t } = useTranslation();

  return (
    <>
      <div className={styles.card}>
        <div className={styles.text}>
          <span className={styles.title}>{t("landing.sample.offerSubject")}</span>
          <span className={styles.meta}>jobs@nordlicht-software.example</span>
          <span className={styles.badges}>
            <Badge tone="highlight">{t("emails.status.autoAssigned")}</Badge>
          </span>
        </div>
      </div>
      <div className={styles.card}>
        <div className={styles.text}>
          <span className={styles.title}>{t("landing.sample.interviewSubject")}</span>
          <span className={styles.meta}>karriere@mosaik-finance.example</span>
        </div>
      </div>
      <Hint
        tone="highlight"
        icon={<IconSparkles size={20} stroke={2} aria-hidden />}
        title={t("emails.suggestion.label")}
        description={t("emails.suggestion.description", {
          type: t("activities.types.interviewScheduled.label"),
          position: "React Developer",
        })}
      />
    </>
  );
}

const sampleFlow: PhaseFlow = [
  { interviewed: false, offered: false, outcome: "rejected", count: 3 },
  { interviewed: false, offered: false, outcome: "pending", count: 2 },
  { interviewed: true, offered: false, outcome: "rejected", count: 2 },
  { interviewed: true, offered: true, outcome: "declined", count: 1 },
  { interviewed: true, offered: true, outcome: "accepted", count: 1 },
];

export function OverviewVisual() {
  return <ResponsiveFlow flow={sampleFlow} />;
}
