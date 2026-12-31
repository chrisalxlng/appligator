import { Button, Hint, IconButton, SpinnerCircle } from "@appligator/ui";
import { IconAlertTriangle, IconSparkles, IconX } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import styles from "./JobAnalysisStatus.module.css";
import type { JobAnalysis } from "./useJobAnalysis.ts";

type ActiveAnalysis = Exclude<JobAnalysis, { status: "idle" }>;

interface JobAnalysisStatusProps {
  analysis: JobAnalysis;
  onRetry: () => void;
  onDismiss: () => void;
}

export function JobAnalysisStatus({ analysis, onRetry, onDismiss }: JobAnalysisStatusProps) {
  return (
    <output className={styles.status}>
      {analysis.status !== "idle" && (
        <StatusHint analysis={analysis} onRetry={onRetry} onDismiss={onDismiss} />
      )}
    </output>
  );
}

interface StatusHintProps extends JobAnalysisStatusProps {
  analysis: ActiveAnalysis;
}

function StatusHint({ analysis, onRetry, onDismiss }: StatusHintProps) {
  const { t, i18n } = useTranslation();

  if (analysis.status === "analyzing") {
    return (
      <Hint
        tone="highlight"
        icon={<SpinnerCircle size={20} />}
        title={t("jobs.analysis.analyzing")}
        description={t("jobs.analysis.analyzingHint")}
      />
    );
  }

  const dismissButton = (
    <IconButton
      variant={analysis.status === "failed" ? "destructiveSecondary" : "highlightSecondary"}
      size="small"
      label={t("jobs.analysis.dismiss")}
      onClick={onDismiss}
    >
      <IconX size={16} stroke={2.4} aria-hidden />
    </IconButton>
  );

  if (analysis.status === "failed") {
    return (
      <Hint
        tone="destructive"
        icon={<IconAlertTriangle size={20} stroke={2} aria-hidden />}
        title={t("jobs.analysis.failed")}
        description={t(`jobs.analysis.errors.${analysis.error}`)}
        action={
          <Button variant="destructiveSecondary" onClick={onRetry}>
            {t("jobs.analysis.retry")}
          </Button>
        }
        dismissButton={dismissButton}
      />
    );
  }

  const { filledFields } = analysis;
  const fieldList = new Intl.ListFormat(i18n.language).format(
    filledFields.map((field) => t(`fields.${field}`)),
  );

  return (
    <Hint
      tone="highlight"
      icon={<IconSparkles size={20} stroke={2} aria-hidden />}
      title={
        filledFields.length > 0
          ? t("jobs.analysis.filled", { count: filledFields.length })
          : t("jobs.analysis.nothingFilled")
      }
      description={
        filledFields.length > 0
          ? t("jobs.analysis.filledFields", { fields: fieldList })
          : t("jobs.analysis.nothingFilledHint")
      }
      dismissButton={dismissButton}
    />
  );
}
