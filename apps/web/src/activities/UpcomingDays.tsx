import type { UpcomingDay } from "@appligator/shared";
import { useTranslation } from "react-i18next";
import toneStyles from "./ActivityTone.module.css";
import { activityToneOf } from "./activityTone.ts";
import styles from "./UpcomingDays.module.css";

const maxDots = 3;

interface UpcomingDaysProps {
  days: UpcomingDay[];
  selected: string | null;
  onSelect: (date: string | null) => void;
}

export function UpcomingDays({ days, selected, onSelect }: UpcomingDaysProps) {
  const { t, i18n } = useTranslation();

  return (
    <fieldset aria-label={t("activities.overview.dayFilter")} className={styles.days}>
      {days.map(({ date, types }) => {
        const day = new Date(`${date}T00:00`);
        const isSelected = date === selected;
        const dayLabel = day.toLocaleDateString(i18n.language, {
          weekday: "long",
          day: "numeric",
          month: "long",
        });
        return (
          <button
            key={date}
            type="button"
            className={styles.day}
            aria-label={t("activities.overview.day", { date: dayLabel, count: types.length })}
            aria-pressed={isSelected}
            disabled={types.length === 0}
            onClick={() => onSelect(isSelected ? null : date)}
          >
            <span className={styles.weekday}>
              {day.toLocaleDateString(i18n.language, { weekday: "short" })}
            </span>
            <span className={styles.number}>{day.getDate()}</span>
            <span className={styles.dots}>
              {types.slice(0, maxDots).map((type, index) => (
                <span
                  key={index}
                  className={`${styles.dot} ${toneStyles.tone}`}
                  data-tone={activityToneOf(type)}
                />
              ))}
            </span>
          </button>
        );
      })}
    </fieldset>
  );
}
