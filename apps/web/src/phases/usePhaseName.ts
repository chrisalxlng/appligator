import type { Phase } from "@appligator/shared";
import { useTranslation } from "react-i18next";

export function useDefaultPhaseName() {
  const { i18n } = useTranslation();
  return (startedAt: Date) =>
    startedAt.toLocaleDateString(i18n.language, { month: "long", year: "numeric" });
}

export function usePhaseName() {
  const defaultName = useDefaultPhaseName();
  return ({ name, startedAt }: Phase) => name ?? defaultName(new Date(startedAt));
}
