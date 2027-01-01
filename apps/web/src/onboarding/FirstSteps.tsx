import type { Phase } from "@appligator/shared";
import {
  IconBriefcase2,
  IconCheck,
  IconChevronRight,
  IconInbox,
  IconMail,
  IconSparkles,
  type Icon,
} from "@tabler/icons-react";
import { Link, type LinkProps } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAiSettings } from "../ai/aiQueries.ts";
import { useAuth } from "../auth/useAuth.ts";
import { Section } from "../collection/DetailView.tsx";
import sectionActionStyles from "../collection/sectionAction.module.css";
import { useMailAccount } from "../mail/mailQueries.ts";
import { usePhases } from "../phases/phaseQueries.ts";
import { createSafeStorage } from "../storage/safeStorage.ts";
import a11y from "../styles/visuallyHidden.module.css";
import styles from "./FirstSteps.module.css";

const storage = createSafeStorage(() => localStorage);
const dismissedKey = "appligator.firstStepsDismissed";

interface Step {
  key: "ai" | "job" | "application" | "mail";
  icon: Icon;
  to: LinkProps["to"];
  isDone: boolean;
}

/** Guides through the first phase until the first application exists. */
export function FirstSteps({ phase }: { phase: Phase }) {
  const { user } = useAuth();
  const phases = usePhases();
  const [isDismissed, setIsDismissed] = useState(() => storage.read(dismissedKey) === "true");
  const isFirstPhase = phases.data?.length === 1 && !phase.completedAt;

  function dismiss() {
    setIsDismissed(true);
    storage.write(dismissedKey, "true");
  }

  if (user.isDemo || isDismissed || !isFirstPhase || phase.applicationCount > 0) return null;
  return <StepList phase={phase} onDismiss={dismiss} />;
}

function StepList({ phase, onDismiss }: { phase: Phase; onDismiss: () => void }) {
  const { t } = useTranslation();
  const aiSettings = useAiSettings();
  const mailAccount = useMailAccount();

  if (aiSettings.isPending || mailAccount.isPending) return null;

  const steps: Step[] = [
    { key: "ai", icon: IconSparkles, to: "/app/settings", isDone: !!aiSettings.data },
    { key: "job", icon: IconBriefcase2, to: "/app/jobs", isDone: phase.jobCount > 0 },
    { key: "application", icon: IconInbox, to: "/app/applications", isDone: false },
    { key: "mail", icon: IconMail, to: "/app/settings", isDone: !!mailAccount.data },
  ];

  return (
    <Section
      title={t("onboarding.title")}
      headingLevel={2}
      action={
        <button type="button" className={sectionActionStyles.sectionAction} onClick={onDismiss}>
          {t("onboarding.dismiss")}
        </button>
      }
    >
      <ol className={styles.steps}>
        {steps.map(({ key, icon: StepIcon, to, isDone }) => (
          <li key={key}>
            <Link to={to} className={styles.step} data-done={isDone || undefined}>
              <span className={styles.icon}>
                {isDone ? (
                  <IconCheck size={20} stroke={2.4} aria-hidden />
                ) : (
                  <StepIcon size={20} stroke={2} aria-hidden />
                )}
              </span>
              <span className={styles.text}>
                <span className={styles.title}>
                  {t(`onboarding.steps.${key}.title`)}
                  {isDone && <span className={a11y.visuallyHidden}> {t("onboarding.done")}</span>}
                </span>
                <span className={styles.description}>
                  {t(`onboarding.steps.${key}.description`)}
                </span>
              </span>
              <IconChevronRight size={16} stroke={2} className={styles.chevron} aria-hidden />
            </Link>
          </li>
        ))}
      </ol>
    </Section>
  );
}
