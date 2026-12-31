import { useTranslation } from "react-i18next";
import { daysAgo, formatTime } from "../details/format.ts";
import { dueTimeOf } from "./nextStep.ts";
import type { UpcomingStep } from "./upcomingSteps.ts";
import { useActivityDateLabel } from "./useActivityDateLabel.ts";

export function useDueDateLabel() {
  const { t, i18n } = useTranslation();
  const pastDateLabel = useActivityDateLabel();

  function dayLabel(dueTime: number) {
    const date = new Date(dueTime);
    const days = daysAgo(date.toISOString());
    if (days >= 0) return pastDateLabel(date.toISOString());
    if (days === -1) return t("common.tomorrow");
    const isThisYear = date.getFullYear() === new Date().getFullYear();
    return date.toLocaleDateString(i18n.language, {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: isThisYear ? undefined : "numeric",
    });
  }

  return ({ activity }: UpcomingStep) => {
    const dueTime = dueTimeOf(activity);
    if (dueTime === null) return null;
    const day = dayLabel(dueTime);
    return activity.appointmentAt
      ? `${day}, ${formatTime(activity.appointmentAt, i18n.language)}`
      : day;
  };
}
