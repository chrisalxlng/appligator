import type { DemoErrorCode } from "@appligator/shared";
import { useTranslation } from "react-i18next";
import { ApiError } from "../api/apiClient.ts";

const limitReached: DemoErrorCode = "demoLimitReached";

/** Trying again doesn't help once a limit of the demo is reached, unlike with other errors. */
export function useSaveErrorText() {
  const { t } = useTranslation();

  return (error: Error | null, fallback: string) =>
    error instanceof ApiError && error.code === limitReached ? t("demo.limitReached") : fallback;
}
