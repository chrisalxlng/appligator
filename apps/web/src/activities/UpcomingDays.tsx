import { useTranslation } from "react-i18next";
import styles from "./UpcomingDays.module.css";
import { isDueOn, type UpcomingStep } from "./upcomingSteps.ts";

const dayCount = 7;

interface UpcomingDaysProps {
  steps: UpcomingStep[];
  selected: Date | null;
  onSelect: (day: Date | null) => void;
}

function nextDays() {
  const today = new Date();
  return Array.from(
    { length: dayCount },
    (_, index) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + index),
  );
}

export function UpcomingDays({ steps, selected, onSelect }: UpcomingDaysProps) {
  const { t, i18n } = useTranslation();

  return (
    <fieldset aria-label={t("activities.overview.dayFilter")} className={styles.days}>
      {nextDays().map((day) => {
        const count = steps.filter((step) => isDueOn(step, day)).length;
        const isSelected = day.getTime() === selected?.getTime();
        const date = day.toLocaleDateString(i18n.language, {
          weekday: "long",
          day: "numeric",
          month: "long",
        });
        return (
          <button
            key={day.getTime()}
            type="button"
            className={styles.day}
            aria-label={t("activities.overview.day", { date, count })}
            aria-pressed={isSelected}
            disabled={count === 0}
            onClick={() => onSelect(isSelected ? null : day)}
          >
            <span className={styles.weekday}>
              {day.toLocaleDateString(i18n.language, { weekday: "short" })}
            </span>
            <span className={styles.number}>{day.getDate()}</span>
            <span className={styles.dot} data-visible={count > 0 ? "" : undefined} />
          </button>
        );
      })}
    </fieldset>
  );
}
