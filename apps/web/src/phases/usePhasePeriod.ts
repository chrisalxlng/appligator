import type { Phase } from "@appligator/shared";
import { useTranslation } from "react-i18next";
import { formatDate } from "../details/format.ts";

export function usePhasePeriod() {
  const { t, i18n } = useTranslation();
  const format = (date: string) => formatDate(date, i18n.language, "long");

  return ({ startedAt, completedAt }: Phase) =>
    completedAt
      ? `${format(startedAt)} – ${format(completedAt)}`
      : t("phases.since", { date: format(startedAt) });
}
